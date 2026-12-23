//
//  Model.swift
//  Renty
//
//  Created by SAIL L1 on 29/12/25.
//

import UIKit


struct LoginResponse: Decodable { // API OUTPUT
    let status: Bool
    let message: String
    let user: UserData?
}

struct UserData: Decodable {
    let id: String
    let full_name: String
    let email: String
    let phone_number: String
    let gender: String
}
