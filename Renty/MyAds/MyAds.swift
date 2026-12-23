import SwiftUI

// ------------------------------------------------------------------
// MODEL
// ------------------------------------------------------------------

struct RentyAdExactModel: Identifiable {
    let id = UUID()
    var title: String
    var subtitle: String
    var imageName: String?
    var isAvailable: Bool
}

// ------------------------------------------------------------------
// MY ADS SCREEN
// ------------------------------------------------------------------

struct RentyMyAdsExactView: View {
    @StateObject private var viewModel = MyAdViewModel()
    @State private var ads: [MyAdsData] = []
    @AppStorage("userEmail") private var userEmail: String = ""

    @State private var showDeleteAlert = false
    @State private var selectedAdId: String?

    var body: some View {
        NavigationStack {
            ZStack {
                RentyLiquidBackground()

                VStack(spacing: 12) {
                    // Header
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("My Ads")
                                .font(.system(size: 26, weight: .bold, design: .rounded))
                                .foregroundColor(RentyPalette.inkPrimary)
                            Text("Manage your listed rentals")
                                .font(.caption)
                                .foregroundColor(RentyPalette.inkSecondary)
                        }
                        Spacer()
                        if !ads.isEmpty {
                            Text("\(ads.count) Listed")
                                .font(.caption.weight(.semibold))
                                .foregroundColor(RentyPalette.accentStart)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 6)
                                .liquidGlassPill(fillOpacity: 0.85)
                        }
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 10)

                    // Ad Cards
                    ScrollView(.vertical, showsIndicators: false) {
                        if viewModel.isLoading && ads.isEmpty {
                            ProgressView("Loading your ads...")
                                .tint(RentyPalette.accentStart)
                                .foregroundColor(RentyPalette.inkSecondary)
                                .frame(maxWidth: .infinity)
                                .padding(.top, 60)
                        } else if ads.isEmpty {
                            VStack(spacing: 14) {
                                Image(systemName: "doc.text.magnifyingglass")
                                    .font(.system(size: 36))
                                    .foregroundColor(RentyPalette.accentStart)

                                Text(viewModel.errorMessage ?? "No ads found.")
                                    .font(.subheadline.weight(.medium))
                                    .foregroundColor(RentyPalette.inkPrimary)
                                    .multilineTextAlignment(.center)

                                Button {
                                    loadAds()
                                } label: {
                                    Text("Refresh")
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundColor(.white)
                                        .padding(.horizontal, 24)
                                        .padding(.vertical, 10)
                                        .background(
                                            Capsule()
                                                .fill(
                                                    LinearGradient(
                                                        colors: [RentyPalette.accentStart, RentyPalette.accentEnd],
                                                        startPoint: .leading,
                                                        endPoint: .trailing
                                                    )
                                                )
                                        )
                                }
                            }
                            .frame(maxWidth: .infinity)
                            .padding(28)
                            .liquidGlassCard(cornerRadius: 24, fillOpacity: 0.78)
                            .padding(.horizontal, 20)
                            .padding(.top, 40)
                        } else {
                            LazyVStack(spacing: 14) {
                                ForEach($ads, id: \.id) { myads in
                                    RentyAdCardExactView(ad: myads) { id in
                                        selectedAdId = id
                                        showDeleteAlert = true
                                    }
                                }
                            }
                            .padding(.horizontal, 16)
                            .padding(.bottom, safeBottom() + 24)
                        }
                    }
                    .refreshable {
                        loadAds()
                    }
                }
            }
            .alert("Delete Product?", isPresented: $showDeleteAlert) {
                Button("Delete", role: .destructive) {
                    if let id = selectedAdId {
                        deleteProduct(ids: id)
                    }
                }
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("This action cannot be undone.")
            }
            .onAppear {
                loadAds()
            }
            .onChange(of: userEmail) { _ in
                loadAds()
            }
            .onReceive(NotificationCenter.default.publisher(for: Notification.Name("ProductAdded"))) { _ in
                loadAds()
            }
        }
    }

    private func loadAds() {
        viewModel.getItems { success, _, items in
            ads = success ? items : []
        }
    }

    func deleteProduct(ids: String) {
        viewModel.deleteProduct(id: ids) { success, _ in
            if success {
                loadAds()
            }
        }
    }

    private func safeBottom() -> CGFloat {
        let window = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .first?.windows.first
        return window?.safeAreaInsets.bottom ?? 12
    }
}

// ------------------------------------------------------------------
// AD CARD (Airy Liquid Glass)
// ------------------------------------------------------------------

fileprivate struct RentyAdCardExactView: View {
    @Binding var ad: MyAdsData
    var onDelete: (String) -> Void

    var body: some View {
        HStack(spacing: 14) {
            if let url = URL(string: ServiceApi.BaseUrl + "image/\(ad.image)") {
                AsyncImage(url: url) { phase in
                    switch phase {
                    case .empty:
                        ProgressView()
                            .tint(RentyPalette.accentStart)
                            .frame(width: 110, height: 96)
                    case .success(let image):
                        image
                            .resizable()
                            .scaledToFill()
                            .frame(width: 110, height: 96)
                            .clipped()
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                    case .failure:
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .fill(Color(red: 0.93, green: 0.95, blue: 0.99))
                            .frame(width: 110, height: 96)
                            .overlay(
                                Image(systemName: "photo")
                                    .foregroundColor(RentyPalette.inkSecondary)
                            )
                    @unknown default:
                        EmptyView()
                    }
                }
            } else {
                RoundedRectangle(cornerRadius: 14, style: .continuous)
                    .fill(Color(red: 0.93, green: 0.95, blue: 0.99))
                    .frame(width: 110, height: 96)
                    .overlay(
                        Image(systemName: "photo")
                            .foregroundColor(RentyPalette.inkSecondary)
                    )
            }

            VStack(alignment: .leading, spacing: 6) {
                HStack(alignment: .top) {
                    Text(ad.name)
                        .font(.subheadline.weight(.bold))
                        .foregroundColor(RentyPalette.inkPrimary)
                        .lineLimit(1)

                    Spacer()

                    Button(action: {
                        onDelete(ad.id)
                    }) {
                        Image(systemName: "trash.fill")
                            .font(.caption)
                            .foregroundColor(.red)
                            .padding(8)
                            .background(Color.red.opacity(0.12))
                            .clipShape(Circle())
                    }
                }

                Text(ad.description)
                    .font(.caption)
                    .foregroundColor(RentyPalette.inkSecondary)
                    .lineLimit(2)

                HStack(spacing: 8) {
                    Text("₹ \(ad.price)/day")
                        .font(.caption.weight(.semibold))
                        .foregroundColor(RentyPalette.accentStart)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .background(RentyPalette.accentSoft)
                        .clipShape(Capsule())

                    Text(ad.location)
                        .font(.caption2)
                        .foregroundColor(RentyPalette.inkSecondary)
                        .lineLimit(1)
                }
            }
        }
        .padding(12)
        .liquidGlassCard(cornerRadius: 20, fillOpacity: 0.78)
    }
}

struct RentyMyAdsExactView_Previews: PreviewProvider {
    static var previews: some View {
        RentyMyAdsExactView()
            .previewDevice("iPhone 15 Pro")
    }
}
