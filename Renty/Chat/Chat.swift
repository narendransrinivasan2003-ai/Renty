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
            @unknown default:
                break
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
            @unknown default:
                break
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
            @unknown default:
                break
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

struct ChatMessageItem: Identifiable, Equatable {
    let id: String
    let text: String
    let isFromMe: Bool
    let timeText: String
}

final class DirectChatThreadViewModel: ObservableObject, CometChatMessageDelegate {
    @Published var messages: [ChatMessageItem] = []
    @Published var isLoading = false

    let receiverUser: User
    private let listenerID: String
    private var myUID: String { CometChat.getLoggedInUser()?.uid ?? "" }

    init(receiverUser: User) {
        self.receiverUser = receiverUser
        self.listenerID = "DirectChat_\(receiverUser.uid ?? UUID().uuidString)"
        CometChat.addMessageListener(listenerID, self)
        fetchHistory()
    }

    deinit {
        CometChat.removeMessageListener(listenerID)
    }

    func fetchHistory() {
        guard let uid = receiverUser.uid else { return }
        isLoading = true
        let request = MessagesRequest.MessageRequestBuilder()
            .set(uid: uid)
            .set(limit: 50)
            .build()

        request.fetchPrevious { [weak self] fetched in
            guard let self else { return }
            let items = (fetched ?? []).compactMap { self.mapMessage($0) }
            DispatchQueue.main.async {
                self.isLoading = false
                self.messages = items
            }
        } onError: { [weak self] _ in
            DispatchQueue.main.async {
                self?.isLoading = false
            }
        }
    }

    func sendText(_ text: String) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, let uid = receiverUser.uid else { return }

        let tempID = UUID().uuidString
        let nowText = Self.formatTime(Date())
        DispatchQueue.main.async {
            self.messages.append(ChatMessageItem(id: tempID, text: trimmed, isFromMe: true, timeText: nowText))
        }

        let msg = TextMessage(receiverUid: uid, text: trimmed, receiverType: .user)
        CometChat.sendTextMessage(message: msg) { [weak self] sent in
            guard let self else { return }
            DispatchQueue.main.async {
                if let idx = self.messages.firstIndex(where: { $0.id == tempID }) {
                    self.messages[idx] = ChatMessageItem(
                        id: "\(sent.id)",
                        text: sent.text,
                        isFromMe: true,
                        timeText: Self.formatTime(Date(timeIntervalSince1970: TimeInterval(sent.sentAt)))
                    )
                }
            }
        } onError: { _ in }
    }

    func onTextMessageReceived(textMessage: TextMessage) {
        guard textMessage.senderUid == receiverUser.uid,
              let item = mapMessage(textMessage) else { return }
        DispatchQueue.main.async {
            if !self.messages.contains(where: { $0.id == item.id }) {
                self.messages.append(item)
            }
        }
    }

    private func mapMessage(_ base: BaseMessage) -> ChatMessageItem? {
        guard let textMsg = base as? TextMessage else { return nil }
        let isMe = textMsg.senderUid == myUID
        let date = Date(timeIntervalSince1970: TimeInterval(textMsg.sentAt))
        return ChatMessageItem(
            id: "\(textMsg.id)",
            text: textMsg.text,
            isFromMe: isMe,
            timeText: Self.formatTime(date)
        )
    }

    private static func formatTime(_ date: Date) -> String {
        let df = DateFormatter()
        df.timeStyle = .short
        return df.string(from: date)
    }
}

struct DirectChatView: View {
    let user: User
    var resolvedName: String? = nil

    @Environment(\.dismiss) private var dismiss
    @StateObject private var threadVM: DirectChatThreadViewModel
    @State private var draftText: String = ""

    init(user: User, resolvedName: String? = nil) {
        self.user = user
        self.resolvedName = resolvedName
        _threadVM = StateObject(wrappedValue: DirectChatThreadViewModel(receiverUser: user))
    }

    private var displayTitle: String {
        if let resolvedName, !resolvedName.isEmpty { return resolvedName }
        let raw = (user.name ?? user.uid ?? "Owner").trimmingCharacters(in: .whitespacesAndNewlines)
        if raw.contains("@") {
            return (raw.components(separatedBy: "@").first ?? raw).capitalized
        }
        return raw
    }

    private var initials: String {
        let parts = displayTitle.split(separator: " ")
        if parts.count >= 2, let f = parts[0].first, let s = parts[1].first {
            return "\(f)\(s)".uppercased()
        }
        return String(displayTitle.prefix(2)).uppercased()
    }

    private var todayLabel: String {
        let df = DateFormatter()
        df.dateFormat = "MMM d, yyyy"
        return "Today, \(df.string(from: Date()))"
    }

    var body: some View {
        VStack(spacing: 0) {
            // Purple-Indigo Gradient Header
            HStack(spacing: 12) {
                Button { dismiss() } label: {
                    Image(systemName: "chevron.left")
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundColor(.white)
                        .frame(width: 34, height: 34)
                }

                ZStack(alignment: .bottomTrailing) {
                    if let avatarURL = user.avatar, let url = URL(string: avatarURL) {
                        AsyncImage(url: url) { phase in
                            if let img = phase.image {
                                img.resizable().scaledToFill()
                            } else {
                                Image("avatar_male").resizable().scaledToFill()
                            }
                        }
                        .frame(width: 42, height: 42)
                        .clipShape(Circle())
                        .overlay(Circle().stroke(Color.white.opacity(0.85), lineWidth: 1.5))
                    } else {
                        Image("avatar_male")
                            .resizable()
                            .scaledToFill()
                            .frame(width: 42, height: 42)
                            .clipShape(Circle())
                            .overlay(Circle().stroke(Color.white.opacity(0.85), lineWidth: 1.5))
                    }

                    Circle()
                        .fill(user.status == .online ? Color.green : Color.gray)
                        .frame(width: 11, height: 11)
                        .overlay(Circle().stroke(Color(red: 0.31, green: 0.27, blue: 0.90), lineWidth: 2))
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text(displayTitle)
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                        .foregroundColor(.white)
                        .lineLimit(1)

                    HStack(spacing: 5) {
                        Circle()
                            .fill(user.status == .online ? Color.green : Color.white.opacity(0.6))
                            .frame(width: 7, height: 7)
                        Text(user.status == .online ? "Online now" : "Offline")
                            .font(.system(size: 12))
                            .foregroundColor(.white.opacity(0.88))
                    }
                }

                Spacer()

                HStack(spacing: 10) {
                    Button { threadVM.sendText("Can we hop on a quick voice call?") } label: {
                        Image(systemName: "phone")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundColor(.white)
                            .frame(width: 34, height: 34)
                            .background(Circle().fill(Color.white.opacity(0.15)))
                    }
                    Button { threadVM.sendText("Would you like a quick video tour of the item?") } label: {
                        Image(systemName: "video")
                            .font(.system(size: 15, weight: .semibold))
                            .foregroundColor(.white)
                            .frame(width: 34, height: 34)
                            .background(Circle().fill(Color.white.opacity(0.15)))
                    }
                }
            }
            .padding(.horizontal, 16)
            .padding(.top, 52)
            .padding(.bottom, 14)
            .background(
                LinearGradient(
                    colors: [Color(red: 0.31, green: 0.27, blue: 0.90), Color(red: 0.43, green: 0.16, blue: 0.85)],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            )

            // Messages Scroll Area
            ScrollViewReader { proxy in
                ScrollView(showsIndicators: false) {
                    VStack(spacing: 14) {
                        HStack(spacing: 6) {
                            Image(systemName: "calendar")
                                .font(.caption2)
                            Text(todayLabel)
                                .font(.caption.weight(.semibold))
                        }
                        .foregroundColor(RentyPalette.accentStart)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(Capsule().fill(RentyPalette.accentSoft))
                        .padding(.top, 12)

                        ForEach(threadVM.messages) { msg in
                            HStack(alignment: .bottom, spacing: 8) {
                                if msg.isFromMe { Spacer(minLength: 48) }

                                if !msg.isFromMe {
                                    Image("avatar_male")
                                        .resizable()
                                        .scaledToFill()
                                        .frame(width: 28, height: 28)
                                        .clipShape(Circle())
                                        .overlay(Circle().stroke(Color.white, lineWidth: 1))
                                }

                                VStack(alignment: msg.isFromMe ? .trailing : .leading, spacing: 4) {
                                    Text(msg.text)
                                        .font(.system(size: 15))
                                        .foregroundColor(msg.isFromMe ? .white : RentyPalette.inkPrimary)
                                        .padding(.horizontal, 14)
                                        .padding(.vertical, 10)
                                        .background(
                                            Group {
                                                if msg.isFromMe {
                                                    LinearGradient(
                                                        colors: [Color(red: 0.36, green: 0.13, blue: 0.71), Color(red: 0.49, green: 0.23, blue: 0.93)],
                                                        startPoint: .topLeading,
                                                        endPoint: .bottomTrailing
                                                    )
                                                } else {
                                                    Color.white
                                                }
                                            }
                                        )
                                        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                                        .shadow(color: Color.black.opacity(0.06), radius: 6, y: 3)

                                    HStack(spacing: 4) {
                                        Text(msg.timeText)
                                            .font(.system(size: 10.5))
                                            .foregroundColor(RentyPalette.inkSecondary)
                                        if msg.isFromMe {
                                            Image(systemName: "checkmark.circle.fill")
                                                .font(.system(size: 10))
                                                .foregroundColor(RentyPalette.accentStart)
                                        }
                                    }
                                }

                                if !msg.isFromMe { Spacer(minLength: 48) }
                            }
                            .id(msg.id)
                        }
                    }
                    .padding(.horizontal, 14)
                    .padding(.bottom, 12)
                }
                .onChange(of: threadVM.messages.count) { _ in
                    if let lastID = threadVM.messages.last?.id {
                        withAnimation { proxy.scrollTo(lastID, anchor: .bottom) }
                    }
                }
            }

            // Quick Action Chips
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    quickChip(icon: "house.fill", title: "Send Listing") {
                        threadVM.sendText("Here are the rental item details.")
                    }
                    quickChip(icon: "calendar", title: "Schedule Visit") {
                        threadVM.sendText("Can we schedule a pickup / visit this weekend?")
                    }
                    quickChip(icon: "location.fill", title: "Share Location") {
                        threadVM.sendText("Please share your pickup location.")
                    }
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
            }

            // Pill Composer
            HStack(spacing: 10) {
                Button { draftText += " 👍" } label: {
                    Image(systemName: "face.smiling")
                        .font(.system(size: 20))
                        .foregroundColor(RentyPalette.inkSecondary)
                }

                TextField("Type a message...", text: $draftText)
                    .font(.system(size: 15))
                    .foregroundColor(RentyPalette.inkPrimary)

                Button { threadVM.sendText("📄 Rental details shared.") } label: {
                    Image(systemName: "paperclip")
                        .font(.system(size: 17))
                        .foregroundColor(RentyPalette.inkSecondary)
                }

                Button { threadVM.sendText("📷 Shared item photo.") } label: {
                    Image(systemName: "camera")
                        .font(.system(size: 17))
                        .foregroundColor(RentyPalette.inkSecondary)
                }

                Button {
                    let text = draftText
                    draftText = ""
                    threadVM.sendText(text)
                } label: {
                    Image(systemName: "paperplane.fill")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundColor(.white)
                        .frame(width: 38, height: 38)
                        .background(
                            LinearGradient(
                                colors: [Color(red: 0.31, green: 0.27, blue: 0.90), Color(red: 0.49, green: 0.23, blue: 0.93)],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .clipShape(Circle())
                }
                .disabled(draftText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            .padding(.leading, 14)
            .padding(.trailing, 6)
            .padding(.vertical, 6)
            .background(Capsule().fill(Color.white).shadow(color: Color.black.opacity(0.08), radius: 10, y: 4))
            .padding(.horizontal, 14)
            .padding(.bottom, 22)
        }
    }

    private func quickChip(icon: String, title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 6) {
                Image(systemName: icon)
                    .font(.system(size: 11, weight: .bold))
                Text(title)
                    .font(.system(size: 12.5, weight: .bold))
            }
            .foregroundColor(RentyPalette.accentStart)
            .padding(.horizontal, 12)
            .padding(.vertical, 7)
            .background(Capsule().fill(Color.white.opacity(0.92)))
            .overlay(Capsule().stroke(RentyPalette.accentStart.opacity(0.22), lineWidth: 1))
        }
    }
}
