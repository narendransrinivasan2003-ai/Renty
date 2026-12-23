import Foundation
import Combine
import SwiftUI


class RentalViewModel: ObservableObject {

    @AppStorage("userEmail") private var userEmail: String = ""
    
    @AppStorage("userChatid") private var userChatid: String = ""
    

    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var isLoggedIn = false
    @Published var getProducts = [GetProductItem]()
    
    
    @Published var getChatid = [ChatDetail]()

    private var cancellables = Set<AnyCancellable>()

    func getItems(completion: @escaping (_ success: Bool, _ message: String) -> Void) {

     
       
        errorMessage = nil

        APIClient.shared.postFormData(
            urlString: ServiceApi.getproduct,
            parameters: [:]
        )
        .sink { completionResult in
            DispatchQueue.main.async {
                self.isLoading = false
            }

            if case let .failure(error) = completionResult {
                let msg = error.localizedDescription
                print("❌ GetProduct error:", error)
                self.errorMessage = msg
                completion(false, msg)
            }
        } receiveValue: { (response: GetProduct) in
            if response.success {
                self.getProducts = response.data
                completion(true, "Retrived successfully")   // ✅ SUCCESS + MESSAGE
            } else {
                self.getProducts = []
                completion(false, "Error Acccuired")  // ✅ FAILURE + MESSAGE
            }
        }
        .store(in: &cancellables)
    }
    
    func addChat(emails:String,chatid:String,completion: @escaping (_ success: Bool, _ message: String) -> Void) {

        guard !emails.isEmpty, !chatid.isEmpty else {
            let msg = "email and chatid required"
            errorMessage = msg
            completion(false, msg)
            return
        }

        isLoading = true
        errorMessage = nil

        APIClient.shared.postFormData(
            urlString: ServiceApi.addChat,
            parameters: [
                "email": emails,
                "chatid": chatid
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
        } receiveValue: { (response: AddChat) in
            if response.success {
               
                completion(true, response.message)   // ✅ SUCCESS + MESSAGE
            } else {
              
                completion(false, response.message)  // ✅ FAILURE + MESSAGE
            }
        }
        .store(in: &cancellables)
    }
    
    func getChatId(completion: @escaping (_ success: Bool, _ message: String) -> Void) {

        isLoading = true
        errorMessage = nil

        let url = ServiceApi.getchatid + "email=" + userEmail

        APIClient.shared
            .getAPI(urlString: url)
            .sink { completionResult in

                DispatchQueue.main.async {
                    self.isLoading = false
                }

                if case let .failure(error) = completionResult {
                    let msg = error.localizedDescription
                    self.errorMessage = msg
                    completion(false, msg)
                }

            } receiveValue: { (response: Chat) in

                if response.status, let detail = response.data {
                    self.userChatid = detail.chatid
                    completion(true, response.message)
                } else {
                    completion(false, response.message)
                }
            }
            .store(in: &cancellables)
    }


}



struct GetProduct: Codable {
    let success: Bool

    let data: [GetProductItem]
}

// MARK: - Datum
struct GetProductItem: Codable {
    let id, name, location, price, description: String
    let brandname, type, image: String
    let status: String?
    let useremail, image_url: String
}



struct Chat: Codable {
    let status: Bool
    let message: String
    let data: ChatDetail?
}

// MARK: - Datum
struct ChatDetail: Codable {
    let id: Int
    let chatid, email: String
}


struct AddChat :Codable {
    let success:Bool
    let id: Int?
    let message: String
    
   
}
