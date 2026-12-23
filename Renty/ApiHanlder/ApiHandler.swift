//
//  ApiHandler.swift
//  Renty
//
//  Created by SAIL L1 on 24/12/25.
//

import Foundation
import Combine
import UIKit

final class APIClient {

    static let shared = APIClient()
    private init() {}

    // ------------------------------------------------
    // MARK: - POST (multipart/form-data)
    // ------------------------------------------------
    func postFormData<T: Decodable>(
        urlString: String,
        parameters: [String: String]
    ) -> AnyPublisher<T, Error> {

        guard let url = URL(string: urlString) else {
            return Fail(error: URLError(.badURL))
                .eraseToAnyPublisher()
        }

        let boundary = UUID().uuidString

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue(
            "multipart/form-data; boundary=\(boundary)",
            forHTTPHeaderField: "Content-Type"
        )

        request.httpBody = createFormDataBody(
            parameters: parameters,
            boundary: boundary
        )

        return URLSession.shared.dataTaskPublisher(for: request)
            .tryMap { data, response in

                // 🔍 DEBUG (remove in production)
                if let raw = String(data: data, encoding: .utf8) {
                    print("RAW RESPONSE:", raw)
                }

                guard let http = response as? HTTPURLResponse,
                      200..<300 ~= http.statusCode else {
                    let statusCode = (response as? HTTPURLResponse)?.statusCode ?? -1
                    throw Self.serverError(from: data, statusCode: statusCode)
                }
                return data
            }
            .decode(type: T.self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .eraseToAnyPublisher()
    }
   
    
    func getAPI<T: Decodable>(urlString: String) -> AnyPublisher<T, Error> {

        guard let url = URL(string: urlString) else {
            return Fail(error: URLError(.badURL))
                .eraseToAnyPublisher()
        }

        var request = URLRequest(url: url)
        request.httpMethod = "GET"

        return URLSession.shared.dataTaskPublisher(for: request)
            .tryMap { data, response in

                // 🔍 DEBUG
                if let raw = String(data: data, encoding: .utf8) {
                    print("RAW RESPONSE:", raw)
                }

                guard let http = response as? HTTPURLResponse,
                      200..<300 ~= http.statusCode else {
                    let statusCode = (response as? HTTPURLResponse)?.statusCode ?? -1
                    throw Self.serverError(from: data, statusCode: statusCode)
                }
                return data
            }
            .decode(type: T.self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .eraseToAnyPublisher()
    }

    // ------------------------------------------------
    // MARK: - Helper (FormData Body Builder)
    // ------------------------------------------------
    private func createFormDataBody(
        parameters: [String: String],
        boundary: String
    ) -> Data {

        var body = Data()

        for (key, value) in parameters {
            body.append("--\(boundary)\r\n")
            body.append("Content-Disposition: form-data; name=\"\(key)\"\r\n\r\n")
            body.append("\(value)\r\n")
        }

        body.append("--\(boundary)--\r\n")
        return body
    }
    
    func uploadMultipart<T: Decodable>(
        urlString: String,
        parameters: [String: String],
        image: UIImage,
        imageKey: String = "image"
    ) -> AnyPublisher<T, Error> {

        guard let url = URL(string: urlString) else {
            return Fail(error: URLError(.badURL))
                .eraseToAnyPublisher()
        }

        guard let imageData = image.jpegData(compressionQuality: 0.8) else {
            return Fail(error: URLError(.cannotDecodeContentData))
                .eraseToAnyPublisher()
        }

        let boundary = UUID().uuidString
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")

        var body = Data()

        // Text params
        for (key, value) in parameters {
            body.append("--\(boundary)\r\n")
            body.append("Content-Disposition: form-data; name=\"\(key)\"\r\n\r\n")
            body.append("\(value)\r\n")
        }

        // Image
        body.append("--\(boundary)\r\n")
        body.append("Content-Disposition: form-data; name=\"\(imageKey)\"; filename=\"product.jpg\"\r\n")
        body.append("Content-Type: image/jpeg\r\n\r\n")
        body.append(imageData)
        body.append("\r\n")

        body.append("--\(boundary)--\r\n")
        request.httpBody = body

        return URLSession.shared.dataTaskPublisher(for: request)
            .tryMap { data, response in
                if let raw = String(data: data, encoding: .utf8) {
                    print("RAW RESPONSE:", raw)
                }

                guard let http = response as? HTTPURLResponse,
                      200..<300 ~= http.statusCode else {
                    let statusCode = (response as? HTTPURLResponse)?.statusCode ?? -1
                    throw Self.serverError(from: data, statusCode: statusCode)
                }
                return data
            }
            .decode(type: T.self, decoder: JSONDecoder())
            .receive(on: DispatchQueue.main)
            .eraseToAnyPublisher()
    }

    private static func serverError(from data: Data, statusCode: Int) -> Error {
        if let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
           let message = json["message"] as? String {
            let detail = (json["error"] as? String).map { " (\($0))" } ?? ""
            return NSError(
                domain: "APIError",
                code: statusCode,
                userInfo: [NSLocalizedDescriptionKey: "HTTP \(statusCode): \(message)\(detail)"]
            )
        }
        let raw = String(data: data, encoding: .utf8) ?? "Bad server response"
        return NSError(
            domain: "APIError",
            code: statusCode,
            userInfo: [NSLocalizedDescriptionKey: "HTTP \(statusCode): \(raw)"]
        )
    }

}
    
extension Data {
    mutating func append(_ string: String) {
        if let data = string.data(using: .utf8) {
            append(data)
        }
    }
}
