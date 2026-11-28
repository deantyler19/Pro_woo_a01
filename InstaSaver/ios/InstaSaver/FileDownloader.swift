import Foundation

/// URLSession 다운로드 + 진행률. 완료되면 임시 폴더의 .mp4 파일 URL 을 돌려준다.
final class FileDownloader: NSObject, URLSessionDownloadDelegate, @unchecked Sendable {
    private var continuation: CheckedContinuation<URL, Error>?
    private var onProgress: (@Sendable (Double) -> Void)?
    private var session: URLSession?
    private var movedFile: URL?

    func download(from url: URL, progress: @escaping @Sendable (Double) -> Void) async throws -> URL {
        try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { (cont: CheckedContinuation<URL, Error>) in
                self.continuation = cont
                self.onProgress = progress
                let s = URLSession(configuration: .default, delegate: self, delegateQueue: nil)
                self.session = s
                s.downloadTask(with: url).resume()
            }
        } onCancel: {
            self.session?.invalidateAndCancel()
        }
    }

    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask,
                    didWriteData bytesWritten: Int64, totalBytesWritten: Int64,
                    totalBytesExpectedToWrite: Int64) {
        guard totalBytesExpectedToWrite > 0 else { return }
        onProgress?(Double(totalBytesWritten) / Double(totalBytesExpectedToWrite))
    }

    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask,
                    didFinishDownloadingTo location: URL) {
        // 이 콜백이 끝나면 location 파일이 지워지므로 여기서 바로 옮긴다.
        if let http = downloadTask.response as? HTTPURLResponse, !(200..<300).contains(http.statusCode) {
            return // didCompleteWithError 에서 처리
        }
        let dest = FileManager.default.temporaryDirectory
            .appendingPathComponent(UUID().uuidString).appendingPathExtension("mp4")
        do {
            try FileManager.default.moveItem(at: location, to: dest)
            movedFile = dest
        } catch {
            movedFile = nil
        }
    }

    func urlSession(_ session: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        defer { session.finishTasksAndInvalidate(); continuation = nil }
        if let error = error {
            continuation?.resume(throwing: (error as? URLError)?.code == .cancelled ? CancellationError() : AppError.network)
        } else if let file = movedFile {
            continuation?.resume(returning: file)
        } else {
            continuation?.resume(throwing: AppError.server("영상을 내려받지 못했습니다."))
        }
    }
}
