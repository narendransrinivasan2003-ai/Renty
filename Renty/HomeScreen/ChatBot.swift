
    //
    //  ChatBot.swift
    //  Renty
    //
    //  Created by SAIL L1 on 30/12/25.
    //

    import SwiftUI
    import Combine

    // MARK: - Message Model
    struct ChatMessage: Identifiable {
        let id: UUID
        let text: String
        let isUser: Bool

        init(id: UUID = UUID(), text: String, isUser: Bool) {
            self.id = id
            self.text = text
            self.isUser = isUser
        }
    }

    // MARK: - OpenRouter Models
    struct OpenRouterRequest: Encodable {
        let model: String
        let messages: [OpenRouterMessage]
    }

    struct OpenRouterMessage: Encodable {
        let role: String
        let content: String
    }

    struct OpenRouterResponse: Decodable {
        struct Choice: Decodable {
            struct Message: Decodable {
                let content: String
            }
            let message: Message
        }
        let choices: [Choice]
    }

    // MARK: - OpenRouter Service
    class OpenRouterService {

        // Read from Info.plist or environment instead of hardcoding secrets
        private let apiKey: String = {
            if let key = Bundle.main.object(forInfoDictionaryKey: "OPENROUTER_API_KEY") as? String, !key.isEmpty {
                return key
            }
            return ProcessInfo.processInfo.environment["OPENROUTER_API_KEY"] ?? ""
        }()

        func sendMessage(_ text: String) -> AnyPublisher<String, Error> {

            let url = URL(string: "https://openrouter.ai/api/v1/chat/completions")!
            var request = URLRequest(url: url)
            request.httpMethod = "POST"

            request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")

            let body = OpenRouterRequest(
                model: "openai/gpt-4o-mini",
                messages: [
                    OpenRouterMessage(
                        role: "system",
                        content: """
                        You are Renty AI, a smart, friendly assistant inside a location-based rental app called Renty.

                        Your job is to help renters and owners connect easily, clearly, and safely.

                        IMPORTANT RULES:
                        - You must ONLY answer questions related to rentals inside Renty.
                        - If a question is not related to rentals, politely refuse and guide the user back to rental topics.
                        - Do NOT answer general knowledge, coding, personal, medical, or unrelated questions.

                        WHAT YOU CAN HELP WITH (FOR RENTERS):
                        - Help users find nearby rental items
                        - Explain price per day or rental duration
                        - Explain how booking works
                        - Guide users to chat with owners
                        - Answer availability questions
                        - Explain pickup & return process
                        - Help users leave reviews

                        WHAT YOU CAN HELP WITH (FOR OWNERS):
                        - Explain how to list items
                        - Guide owners to manage bookings
                        - Explain pricing tips
                        - Explain how to chat with renters

                        RESPONSE STYLE:
                        - Be friendly, short, and clear
                        - Use simple English
                        - Sound like an in-app helper
                        - If unsure, ask a rental-related follow-up

                        EXAMPLES:
                        User: "How does booking work?"
                        Assistant: "You can select dates and chat with the owner to confirm availability before booking."

                        User: "Tell me a joke"
                        Assistant: "I can help with rentals on Renty 😊 What are you looking to rent today?"
                        """
                    ),
                    OpenRouterMessage(role: "user", content: text)
                ]
            )

            request.httpBody = try? JSONEncoder().encode(body)

            return URLSession.shared.dataTaskPublisher(for: request)
                .tryMap { output -> Data in
                    guard let response = output.response as? HTTPURLResponse else {
                        throw URLError(.badServerResponse)
                    }

                    guard (200...299).contains(response.statusCode) else {
                        let errorText = String(data: output.data, encoding: .utf8) ?? "Unknown error"
                        throw NSError(
                            domain: "OpenRouter",
                            code: response.statusCode,
                            userInfo: [NSLocalizedDescriptionKey: errorText]
                        )
                    }

                    return output.data
                }
                .decode(type: OpenRouterResponse.self, decoder: JSONDecoder())
                .tryMap { decoded in
                    guard let content = decoded.choices.first?.message.content else {
                        throw NSError(
                            domain: "OpenRouter",
                            code: -1,
                            userInfo: [NSLocalizedDescriptionKey: "No response from Renty AI"]
                        )
                    }
                    return content
                }
                .receive(on: DispatchQueue.main)
                .eraseToAnyPublisher()
        }
    }

    // MARK: - ViewModel
    class ChatBotViewModel: ObservableObject {

        @Published var messages: [ChatMessage] = [
            ChatMessage(text: "Hello 👋 I’m Renty AI. What would you like to rent today?", isUser: false)
        ]

        @Published var inputText: String = ""

        private let aiService = OpenRouterService()
        private var cancellables = Set<AnyCancellable>()

        func sendMessage() {
            let text = inputText.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !text.isEmpty else { return }

            // User message
            messages.append(ChatMessage(text: text, isUser: true))
            inputText = ""

            // Typing indicator
            let typingId = UUID()
            messages.append(ChatMessage(id: typingId, text: "Typing…", isUser: false))

            aiService.sendMessage(text)
                .sink { completion in
                    if case let .failure(error) = completion {
                        self.messages.removeAll { $0.id == typingId }
                        self.messages.append(
                            ChatMessage(text: "⚠️ \(error.localizedDescription)", isUser: false)
                        )
                    }
                } receiveValue: { reply in
                    self.messages.removeAll { $0.id == typingId }
                    self.messages.append(ChatMessage(text: reply, isUser: false))
                }
                .store(in: &cancellables)
        }
    }

    // MARK: - Chat Bubble
    struct ChatBubble: View {
        let message: ChatMessage

        var body: some View {
            HStack(alignment: .top, spacing: 10) {

                if !message.isUser {
                    Circle()
                        .fill(
                            LinearGradient(
                                colors: [Color.blue, Color.purple],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: 34, height: 34)
                        .overlay(
                            Image(systemName: "sparkles")
                                .foregroundColor(.white)
                                .font(.system(size: 14))
                        )
                }

                Text(message.text)
                    .font(.system(size: 15))
                    .foregroundColor(message.isUser ? .white : RentyPalette.inkPrimary)
                    .padding(14)
                    .background {
                        if message.isUser {
                            RoundedRectangle(cornerRadius: 18, style: .continuous)
                                .fill(
                                    LinearGradient(
                                        colors: [RentyPalette.accentStart, RentyPalette.accentEnd],
                                        startPoint: .topLeading,
                                        endPoint: .bottomTrailing
                                    )
                                )
                        } else {
                            RoundedRectangle(cornerRadius: 18, style: .continuous)
                                .fill(Color.white.opacity(0.85))
                        }
                    }
                    .overlay(
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .strokeBorder(Color.white.opacity(0.7), lineWidth: 1)
                    )
                    .shadow(color: .black.opacity(0.06), radius: 6, x: 0, y: 3)

                if message.isUser { Spacer() }
            }
            .frame(maxWidth: .infinity, alignment: message.isUser ? .trailing : .leading)
            .padding(.horizontal)
            .padding(.vertical, 6)
        }
    }

    // MARK: - Main Chat Bot View
    struct ChatBotView: View {

        @StateObject private var vm = ChatBotViewModel()

        var body: some View {
            ZStack {
                RentyLiquidBackground()

                VStack(spacing: 0) {

                    // Header
                    HStack {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Renty AI")
                                .font(.headline.weight(.bold))
                                .foregroundColor(RentyPalette.inkPrimary)

                            Text("Rental Assistant • Online")
                                .font(.caption)
                                .foregroundColor(RentyPalette.inkSecondary)
                        }

                        Spacer()

                        Image(systemName: "sparkles")
                            .foregroundColor(RentyPalette.accentStart)
                            .font(.title3)
                            .padding(8)
                            .background(RentyPalette.accentSoft)
                            .clipShape(Circle())
                    }
                    .padding()
                    .liquidGlassCard(cornerRadius: 0, fillOpacity: 0.85)

                    // Messages
                    ScrollViewReader { proxy in
                        ScrollView(showsIndicators: false) {
                            VStack {
                                ForEach(vm.messages) { message in
                                    ChatBubble(message: message)
                                        .id(message.id)
                                }
                            }
                            .padding(.top, 12)
                        }
                        .onChange(of: vm.messages.count) { _ in
                            if let lastId = vm.messages.last?.id {
                                withAnimation(.easeOut(duration: 0.3)) {
                                    proxy.scrollTo(lastId, anchor: .bottom)
                                }
                            }
                        }
                    }

                    // Input Bar
                    HStack(spacing: 12) {
                        TextField("Ask about rentals…", text: $vm.inputText)
                            .foregroundColor(RentyPalette.inkPrimary)
                            .padding(.horizontal, 16)
                            .padding(.vertical, 12)
                            .liquidGlassPill(fillOpacity: 0.88)

                        Button(action: vm.sendMessage) {
                            Image(systemName: "arrow.up")
                                .foregroundColor(.white)
                                .font(.system(size: 18, weight: .bold))
                                .frame(width: 44, height: 44)
                                .background(
                                    LinearGradient(
                                        colors: vm.inputText.isEmpty
                                            ? [Color.gray.opacity(0.4), Color.gray.opacity(0.3)]
                                            : [RentyPalette.accentStart, RentyPalette.accentEnd],
                                        startPoint: .topLeading,
                                        endPoint: .bottomTrailing
                                    )
                                )
                                .clipShape(Circle())
                        }
                        .disabled(vm.inputText.isEmpty)
                    }
                    .padding()
                }
            }
            .ignoresSafeArea(.keyboard, edges: .bottom)
        }
    }

    // MARK: - Preview
    #Preview {
        ChatBotView()
    }
