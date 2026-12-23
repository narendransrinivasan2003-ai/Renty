//
//  AddProductViewModel.swift
//  Renty
//
//  Created by SAIL L1 on 30/12/25.
//

import SwiftUI
import Combine

class AddProductViewModel:ObservableObject {
    
    
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var isLoggedIn = false
    @Published var user: UserData?

    private var cancellables = Set<AnyCancellable>()

    
    
    
    
    
    func addProduct(
        name: String,
        location: String,
        price: String,
        description: String,
        brandname: String,
        type: String,
        useremail: String,
        image: UIImage,
        completion: @escaping (_ success: Bool, _ message: String) -> Void
    ) {

        isLoading = true
        errorMessage = nil

        let params = [
            "name": name,
            "location": location,
            "price": price,
            "description": description,
            "brandname": brandname,
            "type": type,
            "useremail": useremail
        ]

        APIClient.shared
            .uploadMultipart(
                urlString: ServiceApi.addproduct,
                parameters: params,
                image: image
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
            } receiveValue: { (response: AddProductResponse) in
                if response.success {
                    completion(true, response.message)
                } else {
                    self.errorMessage = response.message
                    completion(false, response.message)
                }
            }
            .store(in: &cancellables)
    }

}
struct AddProductResponse: Codable {
    let success: Bool
    let message: String
    let productId: Int?

    enum CodingKeys: String, CodingKey {
        case success
        case message
        case productId = "product_id"
    }
}
