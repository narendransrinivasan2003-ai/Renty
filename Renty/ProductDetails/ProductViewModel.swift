//
//  ProductViewModel.swift
//  Renty
//
//  Created by SAIL L1 on 30/12/25.
//

import Foundation
import Combine
import SwiftUI


class ProductViewModel: ObservableObject {

    
    
   
    

    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var isLoggedIn = false
  
    
    
   

    private var cancellables = Set<AnyCancellable>()

   
    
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
    
    func getChatId(email:String,completion: @escaping (_ success: Bool, _ message: String, _ chatId: String?) -> Void)
 {

        isLoading = true
        errorMessage = nil

        let url = ServiceApi.getchatid + "email=" + email

        APIClient.shared
            .getAPI(urlString: url)
            .sink { completionResult in

                DispatchQueue.main.async {
                    self.isLoading = false
                }

                if case let .failure(error) = completionResult {
                    let msg = error.localizedDescription
                    self.errorMessage = msg
                    completion(false, msg, "")
                }

            } receiveValue: { (response: Chat) in

                if response.status, let detail = response.data {
                    completion(true, response.message, detail.chatid)
                } else {
                    completion(false, response.message, "")
                }
            }
            .store(in: &cancellables)
    }


}




