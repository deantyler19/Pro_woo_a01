import SwiftUI

@MainActor
final class DownloaderViewModel: ObservableObject {
    enum State: Equatable {
        case idle
        case resolving
        case downloading(Double)
        case saved(URL)
        case failed(String)
    }

    @Published var link = ""
    @Published private(set) var state: State = .idle
    @Published private(set) var media: ResolvedMedia?

    @AppStorage("serverURL") private var serverURL = ""
    @AppStorage("apiKey") private var apiKey = ""

    private var task: Task<Void, Never>?

    var isBusy: Bool {
        switch state {
        case .resolving, .downloading: return true
        default: return false
        }
    }

    func start() {
        let trimmed = link.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, !isBusy else { return }
        media = nil
        state = .resolving
        task = Task {
            do {
                let resolved = try await APIClient().resolve(link: trimmed, server: serverURL, apiKey: apiKey)
                media = resolved
                state = .downloading(0)
                let file = try await FileDownloader().download(from: resolved.videoURL) { [weak self] p in
                    Task { @MainActor in self?.state = .downloading(p) }
                }
                try await PhotoSaver.saveVideo(at: file)
                state = .saved(file)
            } catch is CancellationError {
                state = .idle
            } catch {
                state = .failed(error.localizedDescription)
            }
        }
    }

    func cancel() {
        task?.cancel()
    }
}
