import Foundation
import Combine

@MainActor
final class ProfileSettingsViewModel: ObservableObject {

    // MARK: - Inputs
    @Published var email: String = ""
    @Published var password: String = ""

    // MARK: - Outputs
    @Published var isLoading: Bool = false
    @Published var errorMessage: String?
    @Published var isDeleted: Bool = false

    private var cancellables = Set<AnyCancellable>()

    // MARK: - Delete Account API
    func deleteAccount(completion: @escaping (_ success: Bool, _ message: String) -> Void) {

        // ✅ Validation
        guard !email.isEmpty else {
            let msg = "Email is missing"
            errorMessage = msg
            completion(false, msg)
            return
        }

        isLoading = true
        errorMessage = nil

        print("🟢 Sending email to API:", email)

        APIClient.shared.postFormData(
            urlString: ServiceApi.delect_account,
            parameters: [
                "email": email
            ]
        )
        .sink { [weak self] result in
            self?.isLoading = false

            if case let .failure(error) = result {
                self?.errorMessage = error.localizedDescription
                completion(false, error.localizedDescription)
            }

        } receiveValue: { [weak self] (response: DeleteAccountResponse) in

            if response.status {
                self?.isDeleted = true
                completion(true, response.message)
            } else {
                self?.errorMessage = response.message
                completion(false, response.message)
            }
        }
        .store(in: &cancellables)
    }
}

// MARK: - API Response Model
struct DeleteAccountResponse: Decodable {
    let status: Bool
    let message: String
}
