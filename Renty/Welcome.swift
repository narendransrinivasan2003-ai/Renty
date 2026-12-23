import SwiftUI

struct WelcomeView: View {

    @State private var navigateToLogin = false

    var body: some View {
        ZStack {
            Image("Get Start")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()
                .overlay(
                    LinearGradient(
                        colors: [
                            Color.black.opacity(0.25),
                            Color(red: 0.07, green: 0.08, blue: 0.18).opacity(0.75)
                        ],
                        startPoint: .top,
                        endPoint: .bottom
                    )
                    .ignoresSafeArea()
                )

            VStack(spacing: 24) {
                Spacer().frame(height: 40)

                Image("Renty_logo")
                    .resizable()
                    .scaledToFill()
                    .frame(width: 112, height: 112)
                    .clipShape(Circle())
                    .overlay(Circle().strokeBorder(Color.white.opacity(0.85), lineWidth: 2))
                    .shadow(color: .black.opacity(0.25), radius: 14, y: 8)

                Spacer()

                VStack(spacing: 16) {
                    Text("Welcome to Renty")
                        .font(.system(size: 30, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)

                    Text("Discover your next rental nearby. Seamless booking, verified owners, and instant chat in one place.")
                        .font(.system(size: 15, design: .rounded))
                        .foregroundColor(RentyPalette.inkSecondary)
                        .multilineTextAlignment(.center)

                    LiquidGlassPrimaryButton(title: "Get Started") {
                        navigateToLogin = true
                    }
                    .padding(.top, 4)
                }
                .padding(24)
                .liquidGlassCard(cornerRadius: 28, fillOpacity: 0.85)
                .padding(.horizontal, 20)
                .padding(.bottom, 32)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .navigationBarHidden(true)
        .navigationDestination(isPresented: $navigateToLogin) {
            LoginView()
                .navigationBarHidden(true)
        }
    }
}

struct WelcomeView_Previews: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            WelcomeView()
        }
    }
}
