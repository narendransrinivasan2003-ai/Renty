import Foundation
import Combine

final class SignupViewModel: ObservableObject {

    // MARK: - Input fields
    @Published var email: String = ""
    @Published var password: String = ""
    @Published var phonenumber: String = ""
    @Published var gender: String = "Select Gender"
    @Published var fullname: String = ""

    // MARK: - UI State
    @Published var isLoading: Bool = false
    @Published var errorMessage: String?
    @Published var isRegistered: Bool = false

    private var cancellables = Set<AnyCancellable>()

    // MARK: - Signup API
    func signup(completion: @escaping (_ success: Bool, _ message: String) -> Void) {

        // ✅ Validation (IMPORTANT)
        guard !fullname.isEmpty,
              !email.isEmpty,
              !phonenumber.isEmpty,
              !password.isEmpty,
              gender != "Select Gender" else {

            let msg = "All fields are required"
            errorMessage = msg
            completion(false, msg)
            return
        }

        isLoading = true
        errorMessage = nil

        APIClient.shared
            .postFormData(
                urlString: ServiceApi.Signup,
                parameters: [
                    "full_name": fullname,
                    "email": email,
                    "phone_number": phonenumber,
                    "gender": gender,
                    "password": password,
                    "chatid":"dummy"
                ]
            )
            .sink { completionResult in
                DispatchQueue.main.async {
                    self.isLoading = false
                }

                if case let .failure(error) = completionResult {
                    let msg = error.localizedDescription
                    self.errorMessage = msg
                    completion(false, msg)
                }

            } receiveValue: { (response: SignupResponse) in
                if response.status {
                    self.isRegistered = true
                    completion(true, response.message)
                } else {
                    self.errorMessage = response.message
                    completion(false, response.message)
                }
            }
            .store(in: &cancellables)
    }
}

// MARK: - API Response Model
struct SignupResponse: Decodable {
    let status: Bool
    let message: String
}
