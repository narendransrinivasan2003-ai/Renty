import SwiftUI

struct SplashScreen: View {
    @State private var circleVisible = false
    @State private var logoVisible = false
    @State private var goToWelcome = false

    var body: some View {
        NavigationStack {
            ZStack {
                RentyLiquidBackground()

                VStack(spacing: 20) {
                    ZStack {
                        Circle()
                            .fill(.ultraThinMaterial)
                            .frame(width: 190, height: 190)
                            .overlay(Circle().fill(Color.white.opacity(0.65)))
                            .overlay(
                                Circle()
                                    .strokeBorder(Color.white, lineWidth: 1.5)
                            )
                            .scaleEffect(circleVisible ? 1.0 : 0.6)
                            .opacity(circleVisible ? 1.0 : 0.0)
                            .shadow(color: RentyPalette.accentStart.opacity(circleVisible ? 0.18 : 0.0),
                                    radius: circleVisible ? 24 : 0, x: 0, y: 12)
                            .animation(.easeOut(duration: 0.35), value: circleVisible)

                        Image("Renty_logo")
                            .resizable()
                            .scaledToFill()
                            .frame(width: 140, height: 140)
                            .clipShape(Circle())
                            .scaleEffect(logoVisible ? 1.0 : 0.28)
                            .rotationEffect(.degrees(logoVisible ? 0 : -10))
                            .opacity(logoVisible ? 1.0 : 0.0)
                            .animation(
                                .interpolatingSpring(stiffness: 160, damping: 12)
                                    .speed(1.05)
                                    .delay(0.08),
                                value: logoVisible
                            )
                    }

                    Text("Renty")
                        .font(.system(size: 32, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)
                        .opacity(logoVisible ? 1 : 0)
                        .animation(.easeIn(duration: 0.3).delay(0.15), value: logoVisible)
                }
            }
            .onAppear {
                withAnimation(.easeOut(duration: 0.28)) { circleVisible = true }

                DispatchQueue.main.asyncAfter(deadline: .now() + 0.08) {
                    logoVisible = true
                }

                DispatchQueue.main.asyncAfter(deadline: .now() + 2.2) {
                    goToWelcome = true
                }
            }
            .navigationDestination(isPresented: $goToWelcome) {
                WelcomeView()
            }
        }
    }
}

#Preview {
    SplashScreen()
}
