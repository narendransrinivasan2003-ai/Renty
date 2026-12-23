import SwiftUI

struct ProfileSettingsView: View {

    @StateObject private var vm = ProfileSettingsViewModel()

    @State private var showLogoutAlert = false
    @State private var showDeleteAlert = false
    @State private var navigateToLogin = false

    @AppStorage("LoginView") private var isLoggedIn: Bool = false
    @AppStorage("username") private var userName: String = ""
    @AppStorage("userEmail") private var userEmail: String = ""
    @AppStorage("userChatid") private var userChatid: String = ""
    @AppStorage("userGender") private var userGender: String = ""

    private var avatarAssetName: String {
        userGender.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() == "female"
            ? "avatar_female"
            : "avatar_male"
    }

    var body: some View {
        NavigationStack {
            ZStack {
                RentyLiquidBackground()

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 24) {

                        // MARK: - Profile Header Card
                        VStack(spacing: 12) {
                            ZStack {
                                if UIImage(named: avatarAssetName) != nil {
                                    Image(avatarAssetName)
                                        .resizable()
                                        .scaledToFill()
                                        .frame(width: 108, height: 108)
                                        .clipShape(Circle())
                                        .overlay(
                                            Circle()
                                                .strokeBorder(Color.white, lineWidth: 2.5)
                                        )
                                } else {
                                    Circle()
                                        .fill(RentyPalette.accentSoft)
                                        .frame(width: 108, height: 108)
                                        .overlay(
                                            Circle()
                                                .strokeBorder(Color.white, lineWidth: 2)
                                        )
                                    Image(systemName: "person.crop.circle.fill")
                                        .font(.system(size: 70))
                                        .foregroundColor(RentyPalette.accentStart)
                                }
                            }
                            .shadow(color: RentyPalette.accentStart.opacity(0.18), radius: 14, y: 6)

                            Text(userName.isEmpty ? "User" : userName)
                                .font(.system(size: 26, weight: .bold, design: .rounded))
                                .foregroundColor(RentyPalette.inkPrimary)

                            Text(userEmail.isEmpty ? "Not logged in" : userEmail)
                                .font(.subheadline)
                                .foregroundColor(RentyPalette.inkSecondary)
                                .padding(.horizontal, 14)
                                .padding(.vertical, 6)
                                .liquidGlassPill(fillOpacity: 0.85)
                        }
                        .padding(.top, 36)

                        // MARK: - Options
                        VStack(spacing: 14) {
                            NavigationLink(destination: FeedbackView()) {
                                profileRow(icon: "star.bubble.fill", title: "Feedback", tint: .orange)
                            }
                            .buttonStyle(.plain)

                            Button {
                                showDeleteAlert = true
                            } label: {
                                profileRow(icon: "trash.fill", title: "Delete Account", tint: .red)
                            }
                            .buttonStyle(.plain)

                            Button {
                                showLogoutAlert = true
                            } label: {
                                profileRow(icon: "arrow.backward.circle.fill", title: "Log Out", tint: RentyPalette.accentStart)
                            }
                            .buttonStyle(.plain)
                        }
                        .padding(.horizontal, 20)

                        Spacer(minLength: 40)
                    }
                }
            }
            .navigationBarHidden(true)

            .alert("Log Out", isPresented: $showLogoutAlert) {
                Button("Cancel", role: .cancel) {}
                Button("Log Out", role: .destructive) {
                    clearUserData()
                }
            } message: {
                Text("Are you sure you want to log out?")
            }

            .alert("Delete Account", isPresented: $showDeleteAlert) {
                Button("Cancel", role: .cancel) {}
                Button("Delete", role: .destructive) {
                    vm.email = userEmail
                    vm.deleteAccount { success, _ in
                        if success {
                            clearUserData()
                        }
                    }
                }
            } message: {
                Text("This action is permanent and cannot be undone.")
            }

            .navigationDestination(isPresented: $navigateToLogin) {
                LoginView()
                    .navigationBarBackButtonHidden(true)
            }
        }
        .onAppear {
            vm.email = userEmail
            print("🟡 Email loaded into ViewModel:", vm.email)
        }
    }

    private func profileRow(icon: String, title: String, tint: Color) -> some View {
        HStack(spacing: 16) {
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .fill(tint.opacity(0.14))
                .frame(width: 46, height: 46)
                .overlay(
                    Image(systemName: icon)
                        .font(.title3)
                        .foregroundColor(tint)
                )

            Text(title)
                .font(.headline.weight(.semibold))
                .foregroundColor(RentyPalette.inkPrimary)

            Spacer()

            Image(systemName: "chevron.right")
                .font(.caption.weight(.semibold))
                .foregroundColor(RentyPalette.inkSecondary)
        }
        .padding(14)
        .liquidGlassCard(cornerRadius: 20, fillOpacity: 0.80)
    }

    private func clearUserData() {
        userEmail = ""
        userName = ""
        userChatid = ""
        userGender = ""
        isLoggedIn = false
        navigateToLogin = true
    }
}

#Preview {
    ProfileSettingsView()
}
