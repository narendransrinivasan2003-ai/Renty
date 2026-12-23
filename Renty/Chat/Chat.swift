import Foundation
import CometChatSDK
import CometChatUIKitSwift
import SwiftUI
import Combine

class CometChatViewModel: ObservableObject {

    @Published var isLoggedIn = false
    @Published var errorMessage: String?
    @Published var messageStatus: String?
    @Published var conversations: [Conversation] = []
    @Published var isLoadingConversations = false
    @Published var resolvedNames: [String: String] = [:]

    private var conversationsRequest: ConversationRequest?

    // MARK: - Login
    func login(myUID: String, receiver: String) {
        CometChatUIKit.login(uid: myUID) { result in
            switch result {
            case .success:
                DispatchQueue.main.async {
                    self.isLoggedIn = true
                    self.sendMessage(to: receiver, text: "Hi!")
                }
            case .onError(let error):
                DispatchQueue.main.async {
                    self.errorMessage = error.errorDescription
                }
            }
        }
    }

    func loginWithUIDs(myUID: String) {
        CometChatUIKit.login(uid: myUID) { result in
            switch result {
            case .success:
                print("✅ CometChat login success")
                DispatchQueue.main.async {
                    self.isLoggedIn = true
                    self.fetchConversations()
                }
            case .onError(let error):
                DispatchQueue.main.async {
                    self.errorMessage = error.errorDescription
                }
            }
        }
    }

    func prevoiulogin(myUID: String) {
        CometChatUIKit.login(uid: myUID) { result in
            switch result {
            case .success:
                DispatchQueue.main.async {
                    self.isLoggedIn = true
                    self.fetchConversations()
                }
            case .onError(let error):
                DispatchQueue.main.async {
                    self.errorMessage = error.errorDescription
                }
            }
        }
    }

    // MARK: - Fetch Conversations
    func fetchConversations() {
        DispatchQueue.main.async {
            self.isLoadingConversations = true
        }

        let request = ConversationRequest.ConversationRequestBuilder(limit: 30)
            .setConversationType(conversationType: .user)
            .build()
        self.conversationsRequest = request

        request.fetchNext { fetched in
            DispatchQueue.main.async {
                self.isLoadingConversations = false
                self.conversations = fetched
                self.resolveNamesIfNeeded(for: fetched)
            }
        } onError: { error in
            DispatchQueue.main.async {
                self.isLoadingConversations = false
                self.errorMessage = error?.errorDescription
            }
        }
    }

    // MARK: - Send Message
    func sendMessage(to receiverUID: String, text: String) {
        let msg = TextMessage(
            receiverUid: receiverUID,
            text: text,
            receiverType: .user
        )

        CometChat.sendTextMessage(message: msg) { _ in
            DispatchQueue.main.async {
                self.messageStatus = "Message sent successfully"
            }
        } onError: { error in
            DispatchQueue.main.async {
                self.errorMessage = error?.errorDescription
            }
        }
    }

    // MARK: - Resolve Email-Based CometChat Names to Full Name
    func displayName(for user: User) -> String {
        if let uid = user.uid, let resolved = resolvedNames[uid], !resolved.isEmpty {
            return resolved
        }
        let raw = (user.name ?? user.uid ?? "User").trimmingCharacters(in: .whitespacesAndNewlines)
        if raw.contains("@") {
            let prefix = raw.components(separatedBy: "@").first ?? raw
            return prefix.capitalized
        }
        return raw
    }

    private func resolveNamesIfNeeded(for conversations: [Conversation]) {
        for conv in conversations {
            guard let user = conv.conversationWith as? User,
                  let uid = user.uid,
                  let rawName = user.name,
                  rawName.contains("@"),
                  resolvedNames[uid] == nil,
                  let url = URL(string: ServiceApi.BaseUrl + "get_profile.php") else { continue }

            var request = URLRequest(url: url)
            request.httpMethod = "POST"
            let boundary = UUID().uuidString
            request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")
            var body = Data()
            body.append("--\(boundary)\r\n")
            body.append("Content-Disposition: form-data; name=\"email\"\r\n\r\n")
            body.append("\(rawName)\r\n")
            body.append("--\(boundary)--\r\n")
            request.httpBody = body

            URLSession.shared.dataTask(with: request) { data, _, _ in
                guard let data,
                      let text = String(data: data, encoding: .utf8),
                      text.contains("|"),
                      let fullName = text.components(separatedBy: "|").first?.trimmingCharacters(in: .whitespacesAndNewlines),
                      !fullName.isEmpty else { return }

                DispatchQueue.main.async {
                    self.resolvedNames[uid] = fullName
                    user.name = fullName
                }
            }.resume()
        }
    }
}

struct ConversationsView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        let vc = CometChatConversationsWithMessages()
        vc.view.backgroundColor = .clear
        return vc
    }

    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
}

struct DirectChatView: UIViewControllerRepresentable {
    let user: User
    var resolvedName: String? = nil

    func makeUIViewController(context: Context) -> UIViewController {
        if let resolvedName, !resolvedName.isEmpty {
            user.name = resolvedName
        } else if let raw = user.name, raw.contains("@") {
            user.name = (raw.components(separatedBy: "@").first ?? raw).capitalized
        }
        let indigo = UIColor(red: 0.31, green: 0.27, blue: 0.90, alpha: 1.0)
        let headerStyle = MessageHeaderStyle()
            .set(backIconTint: .white)
            .set(detailIconTint: .white)
            .set(subtitleTextColor: UIColor.white.withAlphaComponent(0.85))
            .set(subtitleTextColorForOffline: UIColor.white.withAlphaComponent(0.65))
            .set(onlineStatusColor: .systemGreen)
            .set(background: .clear)

        let composerStyle = MessageComposerStyle()
            .set(inputBackground: .white)
            .set(inputCornerRadius: CometChatCornerStyle(cornerRadius: 22))
            .set(textColor: UIColor(red: 0.08, green: 0.10, blue: 0.16, alpha: 1.0))
            .set(placeHolderTextColor: UIColor(red: 0.45, green: 0.48, blue: 0.56, alpha: 1.0))
            .set(attachmentIconTint: indigo)
            .set(sendIconTint: indigo)
            .set(dividerTint: .clear)
            .set(background: .clear)

        let chatVC = CometChatMessages()
        chatVC.set(user: user)
        chatVC.set(messagesStyle: MessagesStyle().set(background: .clear))
        chatVC.set(messageHeaderConfiguration: MessageHeaderConfiguration().set(messageHeaderStyle: headerStyle))
        chatVC.set(messageComposerConfiguration: MessageComposerConfiguration().set(messageComposerStyle: composerStyle))
        chatVC.view.backgroundColor = .clear
        return chatVC
    }

    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
}
