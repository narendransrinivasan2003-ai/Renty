//
//  LoginModel.swift
//  Renty
//
//  Created by SAIL L1 on 24/12/25.
//

import Foundation
import Combine

@MainActor
final class LoginViewModel: ObservableObject {

    @Published var email = ""
    @Published var password = ""

    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var isLoggedIn = false
    @Published var user: UserData?

    private var cancellables = Set<AnyCancellable>()

    func login(completion: @escaping (_ success: Bool, _ message: String) -> Void) { // Login

        guard !email.isEmpty, !password.isEmpty else {
            let msg = "Email and password required"
            errorMessage = msg
            completion(false, msg)
            return
        }

        isLoading = true
        errorMessage = nil

        APIClient.shared.postFormData(
            urlString: ServiceApi.Login,
            parameters: [
                "email": email,
                "password": password
            ]
        )
        .sink { [weak self] completionResult in
            Task { @MainActor in
                self?.isLoading = false
            }

            if case let .failure(error) = completionResult {
                let msg = error.localizedDescription
                Task { @MainActor in
                    self?.errorMessage = msg
                }
                completion(false, msg)
            }
        } receiveValue: { [weak self] (response: LoginResponse) in
            Task { @MainActor in
                if response.status {
                    self?.user = response.user
                    self?.isLoggedIn = true
                    self?.errorMessage = nil
                    completion(true, response.message)
                } else {
                    self?.errorMessage = response.message
                    completion(false, response.message)
                }
            }
        }
        .store(in: &cancellables)
    }

}
