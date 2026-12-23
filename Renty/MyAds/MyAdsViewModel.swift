import Foundation
import Combine
import SwiftUI


@MainActor
class MyAdViewModel: ObservableObject {

    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var isLoggedIn = false
    @Published var user = [MyAdsData]()

    private var cancellables = Set<AnyCancellable>()

    func getItems(completion: @escaping (_ success: Bool, _ message: String, _ items: [MyAdsData]) -> Void) {
        let savedEmail = UserDefaults.standard.string(forKey: "userEmail") ?? ""
        let trimmedEmail = savedEmail.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedEmail.isEmpty else {
            let msg = "User email is missing. Please log in again."
            user = []
            errorMessage = msg
            completion(false, msg, [])
            return
        }

        print("🟡 Fetching MyAds for userEmail:", trimmedEmail)
        isLoading = true
        errorMessage = nil

        APIClient.shared.postFormData(
            urlString: ServiceApi.myads,
            parameters: [
                "useremail": trimmedEmail
            ]
        )
        .sink { [weak self] completionResult in
            DispatchQueue.main.async {
                guard let self else {
                    print("❌ MyAdViewModel deallocated before completion")
                    return
                }
                self.isLoading = false

                if case let .failure(error) = completionResult {
                    let msg = error.localizedDescription
                    print("❌ MyAds error:", error)
                    self.errorMessage = msg
                    completion(false, msg, [])
                }
            }
        } receiveValue: { [weak self] (response: MyAds) in
            DispatchQueue.main.async {
                guard let self else {
                    print("❌ MyAdViewModel deallocated before receiveValue")
                    return
                }
                print("✅ MyAds status:", response.status, "count:", response.data.count)
                if response.status {
                    self.objectWillChange.send()
                    self.user = response.data
                    self.errorMessage = nil
                    print("✅ self.user count is now:", self.user.count, "vm:", ObjectIdentifier(self))
                    completion(true, response.message, response.data)
                } else {
                    self.objectWillChange.send()
                    self.user = []
                    self.errorMessage = response.message
                    completion(false, response.message, [])
                }
            }
        }
        .store(in: &cancellables)
    }
    
    func deleteProduct(id:String,completion: @escaping (_ success: Bool, _ message: String) -> Void) { // Login

        guard id != "" else {
            let msg = "id required"
            errorMessage = msg
            completion(false, msg)
            return
        }

        isLoading = true
        errorMessage = nil

        APIClient.shared.postFormData(
            urlString: ServiceApi.delectproduct,
            parameters: [
                "id": id,
               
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
        } receiveValue: { [weak self] (response: DeleteProducts) in
            Task { @MainActor in
                if response.success {
                  
              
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


struct DeleteProducts :Codable {
    let success:Bool
    let message: String
    
   
}



struct MyAds: Codable {
    let status: Bool
    let message: String
    let data: [MyAdsData]
}

// MARK: - Datum
struct MyAdsData: Codable {
    let id, name, location, price, description: String
    let brandname, type, image: String
    let status: String?
    let useremail: String
}


