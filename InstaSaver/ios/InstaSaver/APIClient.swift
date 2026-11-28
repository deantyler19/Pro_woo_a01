import Foundation

struct ResolvedMedia: Decodable {
    let title: String?
    let thumbnail: URL?
    let duration: Double?
    let videoURL: URL

    enum CodingKeys: String, CodingKey {
        case title, thumbnail, duration
        case videoURL = "video_url"
    }
}

enum AppError: LocalizedError {
    case invalidServer
    case server(String)
    case network
    case photosDenied
    case saveFailed

    var errorDescription: String? {
        switch self {
        case .invalidServer: return "설정에서 서버 주소를 올바르게 입력해 주세요."
        case .server(let msg): return msg
        case .network: return "네트워크 연결을 확인해 주세요."
        case .photosDenied: return "설정 > InstaSaver 에서 사진 추가 권한을 허용해 주세요."
        case .saveFailed: return "사진 앱에 저장하지 못했습니다."
        }
    }
}

struct APIClient {
    func resolve(link: String, server: String, apiKey: String) async throws -> ResolvedMedia {
        guard let base = URL(string: server.trimmingCharacters(in: .whitespaces)),
              base.scheme?.hasPrefix("http") == true,
              let endpoint = URL(string: "api/resolve", relativeTo: base) else {
            throw AppError.invalidServer
        }
        var req = URLRequest(url: endpoint, timeoutInterval: 60)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if !apiKey.isEmpty { req.setValue(apiKey, forHTTPHeaderField: "X-API-Key") }
        req.httpBody = try JSONEncoder().encode(["url": link])

        let (data, response): (Data, URLResponse)
        do {
            (data, response) = try await URLSession.shared.data(for: req)
        } catch is CancellationError {
            throw CancellationError()
        } catch {
            throw AppError.network
        }
        guard let http = response as? HTTPURLResponse else { throw AppError.network }
        guard (200..<300).contains(http.statusCode) else {
            struct Detail: Decodable { let detail: String }
            let msg = (try? JSONDecoder().decode(Detail.self, from: data))?.detail
            throw AppError.server(msg ?? "서버 오류 (\(http.statusCode))")
        }
        return try JSONDecoder().decode(ResolvedMedia.self, from: data)
    }
}
