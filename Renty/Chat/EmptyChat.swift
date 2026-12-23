import SwiftUI
import CometChatSDK

struct EmptyChat: View {
    var body: some View {
        ZStack {
            RentyLiquidBackground()

            VStack(spacing: 18) {
                ZStack {
                    Circle()
                        .fill(RentyPalette.accentSoft)
                        .frame(width: 100, height: 100)
                        .overlay(Circle().strokeBorder(Color.white, lineWidth: 1.5))
                    Image(systemName: "bubble.left.and.bubble.right.fill")
                        .font(.system(size: 42))
                        .foregroundColor(RentyPalette.accentStart)
                }

                Text("No Chats Yet")
                    .font(.system(size: 24, weight: .bold, design: .rounded))
                    .foregroundColor(RentyPalette.inkPrimary)

                Text("Start a conversation from any product listing to see your chats here.")
                    .font(.subheadline)
                    .foregroundColor(RentyPalette.inkSecondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 12)
            }
            .padding(28)
            .liquidGlassCard(cornerRadius: 26, fillOpacity: 0.80)
            .padding(.horizontal, 24)
        }
    }
}

struct RootsView: View {
    @AppStorage("userChatid") private var userChatid: String = ""
    @StateObject private var vm = CometChatViewModel()
    @State private var searchText = ""

    private var filteredConversations: [Conversation] {
        guard !searchText.isEmpty else { return vm.conversations }
        return vm.conversations.filter { conv in
            let name = (conv.conversationWith as? User)?.name ?? ""
            return name.localizedCaseInsensitiveContains(searchText)
        }
    }

    private var totalUnread: Int {
        vm.conversations.reduce(0) { $0 + $1.unreadMessageCount }
    }

    var body: some View {
        NavigationStack {
            if vm.isLoggedIn {
                ZStack {
                    RentyLiquidBackground()

                    VStack(spacing: 14) {
                        // Header
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Chats")
                                    .font(.system(size: 26, weight: .bold, design: .rounded))
                                    .foregroundColor(RentyPalette.inkPrimary)
                                Text("Messages with owners & renters")
                                    .font(.caption)
                                    .foregroundColor(RentyPalette.inkSecondary)
                            }
                            Spacer()
                            if totalUnread > 0 {
                                Text("\(totalUnread) Unread")
                                    .font(.caption.weight(.semibold))
                                    .foregroundColor(RentyPalette.accentStart)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 6)
                                    .liquidGlassPill(fillOpacity: 0.85)
                            }
                        }
                        .padding(.horizontal, 20)
                        .padding(.top, 10)

                        // Search bar
                        HStack(spacing: 10) {
                            Image(systemName: "magnifyingglass")
                                .foregroundColor(RentyPalette.inkSecondary)
                            TextField("Search chats...", text: $searchText)
                                .foregroundColor(RentyPalette.inkPrimary)
                                .autocorrectionDisabled(true)
                        }
                        .padding(.vertical, 10)
                        .padding(.horizontal, 14)
                        .liquidGlassCard(cornerRadius: 16, fillOpacity: 0.78)
                        .padding(.horizontal, 16)

                        // Conversations List
                        ScrollView(showsIndicators: false) {
                            if vm.isLoadingConversations && vm.conversations.isEmpty {
                                ProgressView("Loading chats...")
                                    .tint(RentyPalette.accentStart)
                                    .foregroundColor(RentyPalette.inkSecondary)
                                    .frame(maxWidth: .infinity)
                                    .padding(.top, 60)
                            } else if filteredConversations.isEmpty {
                                VStack(spacing: 12) {
                                    Image(systemName: "bubble.left.and.bubble.right")
                                        .font(.system(size: 34))
                                        .foregroundColor(RentyPalette.accentStart)
                                    Text(searchText.isEmpty ? "No conversations yet" : "No matching chats")
                                        .font(.subheadline.weight(.medium))
                                        .foregroundColor(RentyPalette.inkPrimary)
                                }
                                .frame(maxWidth: .infinity)
                                .padding(28)
                                .liquidGlassCard(cornerRadius: 22, fillOpacity: 0.76)
                                .padding(.horizontal, 16)
                                .padding(.top, 32)
                            } else {
                                LazyVStack(spacing: 10) {
                                    ForEach(filteredConversations, id: \.conversationId) { conv in
                                        if let user = conv.conversationWith as? User {
                                            let name = vm.displayName(for: user)
                                            NavigationLink(destination: DirectChatScreen(user: user, displayName: name)) {
                                                ConversationGlassRow(conversation: conv, user: user, displayName: name)
                                            }
                                            .buttonStyle(.plain)
                                        }
                                    }
                                }
                                .padding(.horizontal, 16)
                                .padding(.bottom, 24)
                            }
                        }
                        .refreshable {
                            vm.fetchConversations()
                        }
                    }
                }
                .navigationBarHidden(true)
            } else {
                EmptyChat()
            }
        }
        .onAppear {
            if !userChatid.isEmpty {
                DispatchQueue.main.async {
                    if vm.isLoggedIn {
                        vm.fetchConversations()
                    } else {
                        vm.loginWithUIDs(myUID: userChatid)
                    }
                }
            }
        }
    }
}

// MARK: - WhatsApp-Style Liquid Glass Conversation Row
fileprivate struct ConversationGlassRow: View {
    let conversation: Conversation
    let user: User
    let displayName: String

    private var initials: String {
        let name = displayName.trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = name.split(separator: " ")
        if parts.count >= 2, let f = parts[0].first, let s = parts[1].first {
            return "\(f)\(s)".uppercased()
        }
        return String(name.prefix(2)).uppercased()
    }

    private var lastMessageText: String {
        if let textMsg = conversation.lastMessage as? TextMessage {
            return textMsg.text
        } else if conversation.lastMessage is MediaMessage {
            return "📷 Photo"
        }
        return "Tap to start chatting"
    }

    private var formattedDate: String {
        let date = Date(timeIntervalSince1970: conversation.updatedAt)
        let cal = Calendar.current
        if cal.isDateInToday(date) {
            let df = DateFormatter()
            df.timeStyle = .short
            return df.string(from: date)
        } else if cal.isDateInYesterday(date) {
            return "Yesterday"
        } else {
            let df = DateFormatter()
            df.dateFormat = "dd MMM"
            return df.string(from: date)
        }
    }

    var body: some View {
        HStack(spacing: 14) {
            ZStack(alignment: .bottomTrailing) {
                Circle()
                    .fill(
                        LinearGradient(
                            colors: [RentyPalette.accentStart, RentyPalette.accentEnd],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(width: 52, height: 52)
                    .overlay(
                        Text(initials)
                            .font(.system(size: 17, weight: .bold, design: .rounded))
                            .foregroundColor(.white)
                    )

                if user.status == .online {
                    Circle()
                        .fill(Color.green)
                        .frame(width: 14, height: 14)
                        .overlay(Circle().stroke(Color.white, lineWidth: 2))
                }
            }

            VStack(alignment: .leading, spacing: 5) {
                HStack {
                    Text(displayName)
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)
                        .lineLimit(1)

                    Spacer()

                    Text(formattedDate)
                        .font(.caption2.weight(.medium))
                        .foregroundColor(conversation.unreadMessageCount > 0 ? RentyPalette.accentStart : RentyPalette.inkSecondary)
                }

                HStack(spacing: 6) {
                    Text(lastMessageText)
                        .font(.subheadline)
                        .foregroundColor(RentyPalette.inkSecondary)
                        .lineLimit(1)

                    Spacer()

                    if conversation.unreadMessageCount > 0 {
                        Text("\(conversation.unreadMessageCount)")
                            .font(.caption2.weight(.bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 3)
                            .background(Capsule().fill(RentyPalette.accentStart))
                    }
                }
            }
        }
        .padding(14)
        .liquidGlassCard(cornerRadius: 20, fillOpacity: 0.80)
    }
}

// MARK: - Liquid Glass Direct Chat Screen
struct DirectChatScreen: View {
    let user: User
    let displayName: String

    @Environment(\.dismiss) private var dismiss

    private var initials: String {
        let name = displayName.trimmingCharacters(in: .whitespacesAndNewlines)
        let parts = name.split(separator: " ")
        if parts.count >= 2, let f = parts[0].first, let s = parts[1].first {
            return "\(f)\(s)".uppercased()
        }
        return String(name.prefix(2)).uppercased()
    }

    var body: some View {
        ZStack {
            RentyLiquidBackground()

            VStack(spacing: 12) {
                // Liquid Glass Header
                HStack(spacing: 12) {
                    Button {
                        dismiss()
                    } label: {
                        Image(systemName: "chevron.left")
                            .font(.headline)
                            .foregroundColor(RentyPalette.inkPrimary)
                            .padding(10)
                            .liquidGlassPill(fillOpacity: 0.85)
                    }

                    ZStack(alignment: .bottomTrailing) {
                        Circle()
                            .fill(
                                LinearGradient(
                                    colors: [RentyPalette.accentStart, RentyPalette.accentEnd],
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            )
                            .frame(width: 42, height: 42)
                            .overlay(
                                Text(initials)
                                    .font(.system(size: 14, weight: .bold, design: .rounded))
                                    .foregroundColor(.white)
                            )

                        if user.status == .online {
                            Circle()
                                .fill(Color.green)
                                .frame(width: 12, height: 12)
                                .overlay(Circle().stroke(Color.white, lineWidth: 2))
                        }
                    }

                    VStack(alignment: .leading, spacing: 2) {
                        Text(displayName)
                            .font(.system(size: 17, weight: .bold, design: .rounded))
                            .foregroundColor(RentyPalette.inkPrimary)
                            .lineLimit(1)
                        Text(user.status == .online ? "Online" : "Offline")
                            .font(.caption)
                            .foregroundColor(user.status == .online ? .green : RentyPalette.inkSecondary)
                    }

                    Spacer()
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)

                // Frosted Glass Messages Container
                DirectChatView(user: user, resolvedName: displayName)
                    .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
                    .liquidGlassCard(cornerRadius: 24, fillOpacity: 0.85)
                    .padding(.horizontal, 12)
                    .padding(.bottom, 10)
            }
        }
        .navigationBarHidden(true)
    }
}

struct ChatView: View {
    @ObservedObject var vm: CometChatViewModel

    var body: some View {
        ZStack {
            RentyLiquidBackground()
            ProgressView("Logging in...")
                .tint(RentyPalette.accentStart)
                .foregroundColor(RentyPalette.inkSecondary)
        }
    }
}
