import SwiftUI

// -----------------------------
// MAIN: NewHomeScreen with Navigation
// -----------------------------
struct NewHomeScreen: View {

    @State private var searchText = ""
    @State private var selectedCity = "All City"
    @State private var selectedCategory: String = "All"

    @StateObject private var viewModel = RentalViewModel()
    @State private var showChatBot = false

    let categories = [
        ("all", "All"),
        ("Car", "Car"),
        ("Bike", "Bike"),
        ("Laptop", "Laptop"),
        ("Camera", "Camera"),
        ("Mobile", "phone"),
        ("Fashion", "Fashion")
    ]

    private var filteredProducts: [GetProductItem] {
        viewModel.getProducts.filter { item in
            let categoryMatch = selectedCategory == "All" || item.type == selectedCategory
            let cityMatch = selectedCity == "All City" || item.location == selectedCity
            let searchMatch = searchText.isEmpty || item.name.localizedCaseInsensitiveContains(searchText)
            return categoryMatch && cityMatch && searchMatch
        }
    }

    var body: some View {
        ZStack {
            RentyLiquidBackground()

            VStack(alignment: .leading, spacing: 14) {

                // ---------------------------
                // TOP BAR
                // ---------------------------
                HStack(spacing: 12) {
                    Image("Renty_logo")
                        .resizable()
                        .scaledToFill()
                        .frame(width: 46, height: 46)
                        .clipShape(Circle())
                        .overlay(Circle().strokeBorder(Color.white, lineWidth: 1.5))
                        .shadow(color: RentyPalette.accentStart.opacity(0.18), radius: 8, y: 4)

                    VStack(alignment: .leading, spacing: 2) {
                        Text("Renty")
                            .font(.system(size: 22, weight: .bold, design: .rounded))
                            .foregroundColor(RentyPalette.inkPrimary)
                        Text("Discover rentals nearby")
                            .font(.caption)
                            .foregroundColor(RentyPalette.inkSecondary)
                    }

                    Spacer()

                    Menu {
                        Button("All City") { selectedCity = "All City" }
                        Button("Chennai") { selectedCity = "Chennai" }
                        Button("Thiruvallur") { selectedCity = "Thiruvallur" }
                        Button("Vellore") { selectedCity = "Vellore" }
                        Button("Kanchipuram") { selectedCity = "Kanchipuram" }
                    } label: {
                        HStack(spacing: 6) {
                            Image(systemName: "location.fill")
                                .font(.caption)
                                .foregroundColor(RentyPalette.accentStart)
                            Text(selectedCity)
                                .font(.subheadline.weight(.semibold))
                                .foregroundColor(RentyPalette.inkPrimary)
                                .lineLimit(1)
                                .fixedSize(horizontal: true, vertical: false)
                            Image(systemName: "chevron.down")
                                .font(.caption2)
                                .foregroundColor(RentyPalette.inkSecondary)
                        }
                        .padding(.vertical, 9)
                        .padding(.horizontal, 14)
                        .liquidGlassPill(fillOpacity: 0.78)
                    }
                }
                .padding(.horizontal)

                // ---------------------------
                // SEARCH BAR
                // ---------------------------
                HStack(spacing: 10) {
                    Image(systemName: "magnifyingglass")
                        .foregroundColor(RentyPalette.inkSecondary)

                    TextField("Search cars, bikes, cameras...", text: $searchText)
                        .foregroundColor(RentyPalette.inkPrimary)
                        .autocorrectionDisabled(true)

                    NavigationLink(destination: Notifications_New()) {
                        Image(systemName: "bell.badge.fill")
                            .foregroundColor(RentyPalette.accentStart)
                            .padding(8)
                            .background(RentyPalette.accentSoft)
                            .clipShape(Circle())
                    }
                }
                .padding(.vertical, 10)
                .padding(.horizontal, 14)
                .liquidGlassCard(cornerRadius: 18, fillOpacity: 0.78)
                .padding(.horizontal)

                // ---------------------------
                // CATEGORIES
                // ---------------------------
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        ForEach(categories, id: \.1) { cat in
                            CategoryButton(
                                iconName: cat.0,
                                title: cat.1,
                                isSelected: selectedCategory == cat.1
                            ) {
                                withAnimation(.spring(response: 0.3, dampingFraction: 0.75)) {
                                    selectedCategory = cat.1
                                }
                            }
                        }
                    }
                    .padding(.horizontal)
                    .padding(.vertical, 4)
                }

                HStack {
                    Text("Recommended Items")
                        .font(.system(size: 19, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)
                    Spacer()
                    Text("\(filteredProducts.count) available")
                        .font(.caption.weight(.medium))
                        .foregroundColor(RentyPalette.inkSecondary)
                }
                .padding(.horizontal)

                // ---------------------------
                // PRODUCTS
                // ---------------------------
                ScrollView(.vertical, showsIndicators: false) {
                    if viewModel.isLoading && viewModel.getProducts.isEmpty {
                        ProgressView("Loading items...")
                            .tint(RentyPalette.accentStart)
                            .foregroundColor(RentyPalette.inkSecondary)
                            .frame(maxWidth: .infinity)
                            .padding(.top, 40)
                    } else if filteredProducts.isEmpty {
                        VStack(spacing: 10) {
                            Image(systemName: "tray")
                                .font(.system(size: 32))
                                .foregroundColor(RentyPalette.inkSecondary)
                            Text("No matching items found")
                                .font(.subheadline.weight(.medium))
                                .foregroundColor(RentyPalette.inkPrimary)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(28)
                        .liquidGlassCard(cornerRadius: 24, fillOpacity: 0.72)
                        .padding(.horizontal)
                        .padding(.top, 16)
                    } else {
                        LazyVStack(spacing: 16) {
                            ForEach(filteredProducts, id: \.id) { item in
                                NavigationLink(destination: ProductDetailsView(item: item)) {
                                    LargeProductCard(item: item)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(.horizontal)
                        .padding(.bottom, 90)
                    }
                }
                .refreshable {
                    viewModel.getItems { _, _ in }
                }
            }
            .padding(.top, 8)
        }
        .onAppear {
            viewModel.getItems { _, _ in }
            viewModel.getChatId { _, _ in }
        }
        .onReceive(NotificationCenter.default.publisher(for: Notification.Name("ProductAdded"))) { _ in
            viewModel.getItems { _, _ in }
        }
        .navigationBarHidden(true)
        .sheet(isPresented: $showChatBot) {
            ChatBotView()
        }
        // AI CHAT BOT FLOATING GLASS BUTTON
        .overlay(
            Button(action: {
                showChatBot = true
            }) {
                ZStack {
                    Circle()
                        .fill(
                            LinearGradient(
                                colors: [RentyPalette.accentStart, RentyPalette.accentEnd],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: 58, height: 58)
                        .overlay(Circle().strokeBorder(Color.white.opacity(0.65), lineWidth: 1.5))
                        .shadow(color: RentyPalette.accentStart.opacity(0.35), radius: 12, y: 6)

                    Image(systemName: "sparkles")
                        .font(.system(size: 24, weight: .semibold))
                        .foregroundColor(.white)
                }
            }
            .padding(.trailing, 20)
            .padding(.bottom, 20),
            alignment: .bottomTrailing
        )
    }
}

// -------------------------------------------------------
// MODEL
// -------------------------------------------------------
struct Item: Identifiable {
    let id = UUID()
    let name: String
    let image: String
    let location: String
    let price: String
    let category: String
}

// -------------------------------------------------------
// Item → Product Converter
// -------------------------------------------------------
extension Item {
    func toProduct() -> Product {
        Product(
            title: self.name,
            description: "A high-quality item available for rent.",
            priceLabel: self.price,
            rating: 4.8,
            reviewsCount: 122,
            location: self.location,
            imageName: self.image,
            ownerName: "Verified Owner",
            ownerAvatarName: nil
        )
    }
}

// -------------------------------------------------------
// LARGE PRODUCT CARD (Airy Liquid Glass)
// -------------------------------------------------------
struct LargeProductCard: View {
    var item: GetProductItem

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ZStack(alignment: .topTrailing) {
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .fill(Color(red: 0.93, green: 0.95, blue: 0.99))

                if let url = URL(string: ServiceApi.BaseUrl + "image/\(item.image)") {
                    AsyncImage(url: url) { phase in
                        switch phase {
                        case .empty:
                            ProgressView()
                                .tint(RentyPalette.accentStart)
                                .frame(maxWidth: .infinity, minHeight: 200)
                        case .success(let image):
                            image
                                .resizable()
                                .scaledToFill()
                                .frame(height: 200)
                                .frame(maxWidth: .infinity)
                                .clipped()
                                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                        case .failure:
                            Image(systemName: "photo")
                                .font(.title)
                                .foregroundColor(RentyPalette.inkSecondary)
                                .frame(maxWidth: .infinity, minHeight: 200)
                        @unknown default:
                            EmptyView()
                        }
                    }
                } else {
                    Image(systemName: "photo")
                        .font(.title)
                        .foregroundColor(RentyPalette.inkSecondary)
                        .frame(maxWidth: .infinity, minHeight: 200)
                }

                // Category badge
                Text(item.type)
                    .font(.caption2.weight(.semibold))
                    .foregroundColor(RentyPalette.inkPrimary)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 5)
                    .liquidGlassPill(fillOpacity: 0.85)
                    .padding(10)
            }
            .frame(height: 200)

            VStack(alignment: .leading, spacing: 6) {
                HStack(alignment: .center) {
                    Text(item.name)
                        .font(.system(size: 18, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)
                        .lineLimit(1)

                    Spacer()

                    Text("₹ \(item.price)/day")
                        .font(.subheadline.weight(.bold))
                        .foregroundColor(RentyPalette.accentStart)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(RentyPalette.accentSoft)
                        .clipShape(Capsule())
                }

                HStack(spacing: 5) {
                    Image(systemName: "location.fill")
                        .font(.caption)
                        .foregroundColor(RentyPalette.accentStart)
                    Text(item.location)
                        .foregroundColor(RentyPalette.inkSecondary)
                        .font(.caption)
                }
            }
            .padding(.horizontal, 4)
        }
        .padding(14)
        .liquidGlassCard(cornerRadius: 24, fillOpacity: 0.78)
    }
}

// -------------------------------------------------------
// CATEGORY BUTTON (Airy Liquid Glass)
// -------------------------------------------------------
struct CategoryButton: View {
    let iconName: String
    let title: String
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: 6) {
                ZStack {
                    Circle()
                        .fill(isSelected ? RentyPalette.accentStart : Color.white.opacity(0.82))
                        .frame(width: 58, height: 58)
                        .overlay(
                            Circle()
                                .strokeBorder(
                                    isSelected ? Color.white : Color.white.opacity(0.9),
                                    lineWidth: 1.5
                                )
                        )

                    if UIImage(named: iconName) != nil {
                        Image(iconName)
                            .resizable()
                            .scaledToFit()
                            .frame(width: 30, height: 30)
                    } else {
                        Image(systemName: "square.grid.2x2")
                            .font(.system(size: 20))
                            .foregroundColor(isSelected ? .white : RentyPalette.accentStart)
                    }
                }
                .shadow(color: RentyPalette.accentStart.opacity(isSelected ? 0.25 : 0.08), radius: 8, y: 4)

                Text(title)
                    .font(.caption.weight(isSelected ? .bold : .medium))
                    .foregroundColor(isSelected ? RentyPalette.accentStart : RentyPalette.inkSecondary)
            }
        }
        .buttonStyle(.plain)
    }
}

// -------------------------------------------------------
// NOTIFICATIONS SCREEN (Airy Liquid Glass)
// -------------------------------------------------------
struct NotificationEntry_New: Identifiable {
    let id = UUID()
    let title: String
    let message: String
    let time: String
    let isUnread: Bool
    let systemIcon: String
}

struct Notifications_New: View {

    @Environment(\.dismiss) private var dismiss

    @State private var notifications: [NotificationEntry_New] = [
        .init(title: "Product Booking Successful", message: "Your car is ready!", time: "10:00 am", isUnread: true, systemIcon: "checkmark.seal"),
        .init(title: "Product Pickup/Drop-off time", message: "Pickup time confirmed!", time: "09:00 am", isUnread: false, systemIcon: "clock"),
        .init(title: "Late Return Warning", message: "Please return the car sooner.", time: "Yesterday", isUnread: false, systemIcon: "exclamationmark.triangle"),
        .init(title: "Cancellation Notice", message: "Your reservation has been canceled.", time: "Yesterday", isUnread: false, systemIcon: "xmark.octagon")
    ]

    var body: some View {
        ZStack {
            RentyLiquidBackground()

            VStack(spacing: 14) {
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

                    Text("Notifications")
                        .font(.headline.weight(.bold))
                        .foregroundColor(RentyPalette.inkPrimary)

                    Spacer()

                    Text("\(notifications.filter { $0.isUnread }.count) New")
                        .font(.caption.weight(.semibold))
                        .foregroundColor(RentyPalette.accentStart)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 6)
                        .liquidGlassPill(fillOpacity: 0.85)
                }
                .padding(.horizontal)
                .padding(.top, 8)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 12) {
                        ForEach(notifications) { item in
                            NotificationRow_New(entry: item)
                        }
                    }
                    .padding(.horizontal)
                    .padding(.bottom, 24)
                }
            }
        }
        .navigationBarHidden(true)
    }
}

struct NotificationRow_New: View {
    let entry: NotificationEntry_New

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(RentyPalette.accentSoft)
                    .frame(width: 44, height: 44)

                Image(systemName: entry.systemIcon)
                    .font(.system(size: 18))
                    .foregroundColor(RentyPalette.accentStart)
            }

            VStack(alignment: .leading, spacing: 5) {
                HStack {
                    Text(entry.title)
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(RentyPalette.inkPrimary)
                        .lineLimit(2)
                    Spacer()
                    Text(entry.time)
                        .font(.caption2)
                        .foregroundColor(RentyPalette.inkSecondary)

                    if entry.isUnread {
                        Circle()
                            .fill(RentyPalette.accentStart)
                            .frame(width: 8, height: 8)
                    }
                }

                Text(entry.message)
                    .font(.caption)
                    .foregroundColor(RentyPalette.inkSecondary)
            }
        }
        .padding(14)
        .liquidGlassCard(cornerRadius: 18, fillOpacity: 0.78)
    }
}

// -----------------------------
// PREVIEW
// -----------------------------
struct NewHomeScreen_Previews: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            NewHomeScreen()
        }
    }
}
