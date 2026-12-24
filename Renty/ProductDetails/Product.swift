import SwiftUI
import CometChatSDK
import CometChatUIKitSwift

// -----------------------------
// Models / Sample data
// -----------------------------
struct Product: Identifiable {
    let id = UUID()
    let title: String
    let description: String
    let priceLabel: String
    let rating: Double
    let reviewsCount: Int
    let location: String
    let imageName: String?
    let ownerName: String
    let ownerAvatarName: String?
}

fileprivate let sampleProduct = Product(
    title: "Fortuner",
    description: "A car with high specs that are rented at an affordable price.",
    priceLabel: "₹3000/Day",
    rating: 5.0,
    reviewsCount: 125,
    location: "Thadalam",
    imageName: nil,
    ownerName: "Suriya moffila",
    ownerAvatarName: nil
)

fileprivate struct ReviewItem: Identifiable, Decodable {
    let id: Int
    let author: String
    let gender: String?
    let feedback: String
    let rating: Double

    var avatarAssetName: String {
        (gender ?? "").trimmingCharacters(in: .whitespacesAndNewlines).lowercased() == "female"
            ? "avatar_female"
            : "avatar_male"
    }
}

fileprivate struct ReviewsAPIResponse: Decodable {
    let status: Bool
    let count: Int?
    let average_rating: Double?
    let reviews: [ReviewItem]?
}

// -----------------------------
// Product Details View
// -----------------------------
struct ProductDetailsView: View {
    let item: GetProductItem

    @State private var showReviewSheet = false
    @State private var reviews: [ReviewItem] = []
    @State private var isLoadingReviews = false
    
    @StateObject private var vm = CometChatViewModel()
    
    @AppStorage("username") private var userName: String = ""
    @AppStorage("userChatid") private var userChatid: String = ""
    @AppStorage("userEmail") private var userEmail: String = ""
    
    @StateObject var viewModel = ProductViewModel()
    
    @State private var openChat = false
    
    @State private var newReceiverID: String = ""
    

    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ZStack {
            RentyLiquidBackground()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 18) {
                    // Top floating back bar
                    HStack {
                        Button {
                            dismiss()
                        } label: {
                            Image(systemName: "chevron.left")
                                .font(.headline)
                                .foregroundColor(RentyPalette.inkPrimary)
                                .padding(10)
                                .liquidGlassPill(fillOpacity: 0.85)
                        }
                        Spacer()
                        Text(item.type)
                            .font(.caption.weight(.semibold))
                            .foregroundColor(RentyPalette.accentStart)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .liquidGlassPill(fillOpacity: 0.85)
                    }

                    if let url = URL(string: ServiceApi.BaseUrl+"image/\(item.image)") {

                        AsyncImage(url: url) { phase in
                            switch phase {
                            case .empty:
                                ProgressView()
                                    .tint(.white)
                                    .frame(maxWidth: .infinity, minHeight: 220)

                            case .success(let image):
                                image
                                    .resizable()
                                    .scaledToFill()
                                    .frame(maxWidth: .infinity, maxHeight: 240)
                                    .clipped()
                                    .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))

                            case .failure:
                                RoundedRectangle(cornerRadius: 22, style: .continuous)
                                    .fill(Color.white.opacity(0.14))
                                    .frame(maxWidth: .infinity, minHeight: 220)
                                    .overlay(
                                        Image(systemName: "photo")
                                            .font(.largeTitle)
                                            .foregroundColor(.white.opacity(0.6))
                                    )

                            @unknown default:
                                EmptyView()
                            }
                        }

                    } else {
                        RoundedRectangle(cornerRadius: 22, style: .continuous)
                            .fill(Color.white.opacity(0.14))
                            .frame(maxWidth: .infinity, minHeight: 220)
                            .overlay(
                                Image(systemName: "photo")
                                    .font(.largeTitle)
                                    .foregroundColor(.white.opacity(0.6))
                            )
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        priceAndRatingRow
                        titleAndDescription
                        locationRow
                    }
                    .padding(16)
                    .liquidGlassCard(cornerRadius: 22, fillOpacity: 0.82)

                    ownerRow
                    reviewsHeader
                    reviewsHorizontal

                    Spacer(minLength: 90)
                }
                .padding(.horizontal, 20)
                .padding(.top, 8)
                .padding(.bottom, 16)
            }

            VStack {
                Spacer()
                chatButton
            }
            .padding(.horizontal, 20)
            .padding(.bottom, safeBottomPadding() > 0 ? safeBottomPadding() : 16)
        }
        .sheet(isPresented: $showReviewSheet) {
            AddReviewView(
                ownerEmail: item.useremail,
                reviewerEmail: userEmail,
                onSubmitted: { fetchReviews() }
            )
        }
        .task {
            fetchReviews()
        }
        .sheet(isPresented: $vm.isLoggedIn) {
            NavigationStack {
                ConversationsView()
                    .navigationTitle("Chat")
                    .navigationBarTitleDisplayMode(.inline)
                    .toolbar {
                        ToolbarItem(placement: .navigationBarLeading) {
                            Button("Close") {
                                vm.isLoggedIn = false
                            }
                        }
                    }
            }
        }
        .alert("Chat Error", isPresented: Binding(
            get: { vm.errorMessage != nil },
            set: { if !$0 { vm.errorMessage = nil } }
        )) {
            Button("OK", role: .cancel) {
                vm.errorMessage = nil
            }
        } message: {
            Text(vm.errorMessage ?? "Unable to open chat.")
        }
        .navigationBarHidden(true)
        .task {
            viewModel.getChatId(email: item.useremail) { success, message, chatId in
                if success {
                    newReceiverID = chatId ?? ""
                } else {
                    newReceiverID = ""
                }
            }
        }
    }

    // MARK: - SUBVIEWS

    private var productImage: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 14)
                .fill(Color(.systemGray5))
                .frame(height: 220)

            Image(systemName: "photo")
                .resizable()
                .scaledToFit()
                .frame(height: 110)
                .foregroundColor(.gray.opacity(0.7))
        }
    }

    private var priceAndRatingRow: some View {
        HStack {
            Text("₹ \(item.price)/day")
                .font(.headline.weight(.bold))
                .foregroundColor(RentyPalette.accentStart)

            Spacer()
        }
    }

    private var titleAndDescription: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(item.name)
                .font(.title2)
                .fontWeight(.bold)
                .foregroundColor(RentyPalette.inkPrimary)

            Text(item.description)
                .font(.subheadline)
                .foregroundColor(RentyPalette.inkSecondary)
        }
    }

    private var locationRow: some View {
        HStack(spacing: 8) {
            Image(systemName: "mappin.and.ellipse")
                .foregroundColor(RentyPalette.accentStart)
            Text(item.location)
                .font(.caption)
                .foregroundColor(RentyPalette.inkSecondary)
            Spacer()
        }
    }

    private var ownerRow: some View {
        HStack(spacing: 12) {
            Circle()
                .fill(RentyPalette.accentSoft)
                .frame(width: 44, height: 44)
                .overlay(
                    Image(systemName: "person.crop.circle.fill")
                        .foregroundColor(RentyPalette.accentStart)
                )

            VStack(alignment: .leading) {
                HStack {
                    Text(item.useremail)
                        .font(.subheadline)
                        .fontWeight(.semibold)
                        .foregroundColor(RentyPalette.inkPrimary)
                    Image(systemName: "checkmark.seal.fill")
                        .foregroundColor(RentyPalette.accentStart)
                        .font(.caption2)
                }

                Text("Owner")
                    .font(.caption)
                    .foregroundColor(RentyPalette.inkSecondary)
            }

            Spacer()
        }
        .padding()
        .liquidGlassCard(cornerRadius: 18, fillOpacity: 0.80)
    }

    // ✅ Write Review Button (Star + Gradient Pill)
    private var reviewsHeader: some View {
        HStack {
            Text("Reviews (\(reviews.count))")
                .font(.headline)
                .foregroundColor(RentyPalette.inkPrimary)

            Spacer()

            Button(action: {
                showReviewSheet = true
            }) {
                HStack(spacing: 6) {
                    Image(systemName: "star.fill")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundColor(.yellow)
                    Text("Write Review")
                        .font(.caption.weight(.bold))
                        .foregroundColor(.white)
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .background(
                    Capsule().fill(
                        LinearGradient(
                            colors: [RentyPalette.accentStart, RentyPalette.accentEnd],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                )
                .shadow(color: RentyPalette.accentStart.opacity(0.28), radius: 8, y: 4)
            }
        }
        .padding(.top, 6)
    }

    private var reviewsHorizontal: some View {
        Group {
            if isLoadingReviews && reviews.isEmpty {
                ProgressView()
                    .padding(.vertical, 12)
            } else if reviews.isEmpty {
                Text("No reviews yet. Be the first to leave a review!")
                    .font(.caption)
                    .foregroundColor(RentyPalette.inkSecondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding()
                    .liquidGlassCard(cornerRadius: 14, fillOpacity: 0.72)
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        ForEach(reviews) { review in
                            ReviewCard(review: review)
                        }
                    }
                    .padding(.vertical, 8)
                }
            }
        }
    }

    private func fetchReviews() {
        var components = URLComponents(string: ServiceApi.getReviews)
        components?.queryItems = [URLQueryItem(name: "email", value: item.useremail)]
        guard let url = components?.url else { return }
        isLoadingReviews = true
        URLSession.shared.dataTask(with: url) { data, _, _ in
            defer {
                DispatchQueue.main.async { self.isLoadingReviews = false }
            }
            guard let data,
                  let decoded = try? JSONDecoder().decode(ReviewsAPIResponse.self, from: data),
                  decoded.status else { return }
            DispatchQueue.main.async {
                self.reviews = decoded.reviews ?? []
            }
        }.resume()
    }

    
    
//----------------------------------------------------------------------------------------------------------------
    private var chatButton: some View {
        Button(action: {
     

            print("chat button clicked")

            
            if userChatid != "" && newReceiverID != "" {
                vm.login(myUID: userChatid, receiver: newReceiverID)
            }else {
                viewModel.getChatId(email: userEmail) { success, message,chatid  in
                    if success {   // if email has chat id - > true
                       userChatid = chatid ?? ""

                        
                        
                        viewModel.getChatId(email: item.useremail) { success, message,chatid  in
                            if success {
                               
                                vm.login(myUID: userChatid, receiver: chatid ?? "")
                            }else {
                                
                                let ownerDisplayName = item.useremail.components(separatedBy: "@").first?.capitalized ?? item.useremail
                                registerUser(name: ownerDisplayName) { success, message, uid in
                                    if success { // after register chat id...need to save
                                        viewModel.addChat(emails: item.useremail, chatid: uid ?? "") { success, message in
                                            if success {
                                                vm.login(myUID: userChatid, receiver: uid ?? "")
                                            }
                                        }
                                    }
                                }
                                
                                
                            }
                        }
                        
                    }else { // if email does not have chat id - > false
                        registerUser(name: userName) { success, message, myUid in
                            if success, let myUid = myUid { // after register chat id...need to save
                                userChatid = myUid
                                viewModel.addChat(emails: userEmail, chatid: myUid) { success, message in
                                    if success {
                                        viewModel.getChatId(email: item.useremail) { success, message, receiverChatId in
                                            if success, let receiverChatId = receiverChatId, !receiverChatId.isEmpty {
                                                vm.login(myUID: userChatid, receiver: receiverChatId)
                                            }else {
                                                let ownerDisplayName = item.useremail.components(separatedBy: "@").first?.capitalized ?? item.useremail
                                                registerUser(name: ownerDisplayName) { success, message, receiverUid in
                                                    if success, let receiverUid = receiverUid { // after register chat id...need to save
                                                        viewModel.addChat(emails: item.useremail, chatid: receiverUid) { success, message in
                                                            if success {
                                                                vm.login(myUID: userChatid, receiver: receiverUid)
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                            
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            
//    ---------------------------------------------------------------------------------------------------------------
            
          
        }) {
            HStack(spacing: 12) {
                Image(systemName: "bubble.left.and.bubble.right.fill")
                Text("Chat with Owner")
                    .fontWeight(.semibold)
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(
                ZStack {
                    Capsule()
                        .fill(
                            LinearGradient(
                                colors: [RentyPalette.accentStart, RentyPalette.accentEnd],
                                startPoint: .leading,
                                endPoint: .trailing
                            )
                        )
                    Capsule()
                        .strokeBorder(Color.white.opacity(0.45), lineWidth: 1)
                }
            )
            .shadow(color: RentyPalette.accentStart.opacity(0.32), radius: 14, y: 8)
        }
    }

    private func safeBottomPadding() -> CGFloat {
        UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .first?.windows.first?.safeAreaInsets.bottom ?? 0
    }
    
    
    func registerUser(
        name: String,
        completion: @escaping (_ success: Bool, _ message: String, _ uid: String?) -> Void
    ) {

        // Create unique UID (can also use email if needed)
        let uid = "user\(Int(Date().timeIntervalSince1970 * 100))"

        let user = User(uid: uid, name: name)
       

        CometChatUIKit.create(user: user) { result in
            switch result {

            case .success(let createdUser):
                DispatchQueue.main.async {
                    let createdUID = createdUser.uid ?? ""
                    debugPrint("✅ User registered:", createdUID)
                    completion(true, "User registered successfully", createdUID)
                }

            case .onError(let error):
                DispatchQueue.main.async {
                    debugPrint("❌ Registration failed:", error.errorDescription)
                    completion(false, error.errorDescription, nil)
                }
            }
        }
    }

    
//    func registerUser() {
//    
//        let uid = "user\(Int(Date().timeIntervalSince1970 * 100))"
//        let name = item.name
//    
//        let user = User(uid: uid, name: name)
//    
//        CometChatUIKit.create(user: user) { result in
//            switch result {
//    
//            case .success(let createdUser):
//                DispatchQueue.main.async {
//                    debugPrint("User registered successfully: \(createdUser.uid ?? "")")
//        
//                    // 🔑 LOGIN AFTER REGISTER
//                    if let createdUID = createdUser.uid {
//                       
//                       
//                        viewModel.addChat(emails: item.useremail, chatid: createdUID) { success, message in
//                            vm.login(myUID: userChatid, receiver: createdUID)
//                            
//                        }
//                    }
//                }
//                
//    
//            case .onError(let error):
//                debugPrint("Registration failed: \(error.errorDescription)")
//            }
//        }
//    }
    
    

}

// -----------------------------
// Review Card
// -----------------------------
fileprivate struct ReviewCard: View {
    let review: ReviewItem

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 10) {
                Image(review.avatarAssetName)
                    .resizable()
                    .scaledToFill()
                    .frame(width: 36, height: 36)
                    .clipShape(Circle())
                    .overlay(Circle().stroke(Color.white, lineWidth: 1.5))

                VStack(alignment: .leading, spacing: 2) {
                    Text(review.author)
                        .font(.subheadline)
                        .fontWeight(.bold)
                        .foregroundColor(RentyPalette.inkPrimary)
                        .lineLimit(1)
                    Text("Verified Renter")
                        .font(.caption2)
                        .foregroundColor(RentyPalette.inkSecondary)
                }

                Spacer()

                HStack(spacing: 4) {
                    Image(systemName: "star.fill")
                        .foregroundColor(.orange)
                        .font(.caption2)
                    Text(String(format: "%.1f", review.rating))
                        .font(.caption2.weight(.bold))
                        .foregroundColor(RentyPalette.inkPrimary)
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 4)
                .background(Capsule().fill(Color.orange.opacity(0.14)))
            }

            Text(review.feedback)
                .font(.caption)
                .foregroundColor(RentyPalette.inkSecondary)
                .multilineTextAlignment(.leading)
                .lineLimit(3)
        }
        .padding(14)
        .frame(width: 280, alignment: .leading)
        .liquidGlassCard(cornerRadius: 18, fillOpacity: 0.85)
    }
}

// -----------------------------
// Add Review Screen
// -----------------------------
struct AddReviewView: View {
    var ownerEmail: String = ""
    var reviewerEmail: String = ""
    var onSubmitted: (() -> Void)? = nil

    @Environment(\.dismiss) private var dismiss
    @State private var rating: Int = 5
    @State private var feedback: String = ""
    @State private var isSubmitting = false
    @State private var errorMsg: String?

    private var ratingLabel: String {
        switch rating {
        case 5: return "Excellent"
        case 4: return "Very Good"
        case 3: return "Good"
        case 2: return "Fair"
        default: return "Poor"
        }
    }

    var body: some View {
        NavigationView {
            ZStack {
                RentyLiquidBackground()

                VStack(spacing: 20) {
                    VStack(spacing: 14) {
                        Text("Rate your experience")
                            .font(.system(size: 20, weight: .bold, design: .rounded))
                            .foregroundColor(RentyPalette.inkPrimary)

                        HStack(spacing: 12) {
                            ForEach(1...5, id: \.self) { star in
                                Image(systemName: star <= rating ? "star.fill" : "star")
                                    .font(.system(size: 30))
                                    .foregroundColor(star <= rating ? .orange : RentyPalette.inkSecondary.opacity(0.45))
                                    .scaleEffect(star == rating ? 1.12 : 1.0)
                                    .onTapGesture {
                                        withAnimation(.spring(response: 0.25)) {
                                            rating = star
                                        }
                                    }
                            }
                        }

                        Text(ratingLabel)
                            .font(.caption.weight(.semibold))
                            .foregroundColor(RentyPalette.accentStart)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 4)
                            .background(Capsule().fill(RentyPalette.accentSoft))
                    }
                    .frame(maxWidth: .infinity)
                    .padding(20)
                    .liquidGlassCard(cornerRadius: 22, fillOpacity: 0.84)

                    VStack(alignment: .leading, spacing: 8) {
                        Text("Write your review")
                            .font(.subheadline.weight(.semibold))
                            .foregroundColor(RentyPalette.inkPrimary)

                        ZStack(alignment: .topLeading) {
                            if feedback.isEmpty {
                                Text("Share how the item condition, pickup, and owner communication went...")
                                    .font(.subheadline)
                                    .foregroundColor(RentyPalette.inkSecondary.opacity(0.7))
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 14)
                            }
                            TextEditor(text: $feedback)
                                .scrollContentBackground(.hidden)
                                .frame(height: 140)
                                .padding(8)
                        }
                        .background(Color.white.opacity(0.85))
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 16, style: .continuous)
                                .strokeBorder(Color(red: 0.85, green: 0.88, blue: 0.95), lineWidth: 1)
                        )
                    }
                    .padding(18)
                    .liquidGlassCard(cornerRadius: 22, fillOpacity: 0.84)

                    if let errorMsg {
                        Text(errorMsg)
                            .font(.caption)
                            .foregroundColor(.red)
                    }

                    Spacer()

                    LiquidGlassPrimaryButton(
                        title: isSubmitting ? "Submitting..." : "Submit Review",
                        isLoading: isSubmitting,
                        isDisabled: feedback.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
                    ) {
                        submitReview()
                    }
                }
                .padding(20)
            }
            .navigationTitle("Write Review")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    Button("Close") {
                        dismiss()
                    }
                }
            }
        }
    }

    private func submitReview() {
        let trimmed = feedback.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty, rating >= 1, let url = URL(string: ServiceApi.addReview) else { return }

        isSubmitting = true
        errorMsg = nil

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        let boundary = "Boundary-\(UUID().uuidString)"
        request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")

        var body = Data()
        let params: [String: String] = [
            "email": ownerEmail,
            "reviewer_email": reviewerEmail,
            "rating": "\(rating)",
            "feedback": trimmed
        ]
        for (k, v) in params {
            body.append("--\(boundary)\r\n".data(using: .utf8)!)
            body.append("Content-Disposition: form-data; name=\"\(k)\"\r\n\r\n".data(using: .utf8)!)
            body.append("\(v)\r\n".data(using: .utf8)!)
        }
        body.append("--\(boundary)--\r\n".data(using: .utf8)!)
        request.httpBody = body

        URLSession.shared.dataTask(with: request) { data, _, error in
            DispatchQueue.main.async {
                self.isSubmitting = false
                if let error {
                    self.errorMsg = error.localizedDescription
                    return
                }
                self.onSubmitted?()
                self.dismiss()
            }
        }.resume()
    }
}


