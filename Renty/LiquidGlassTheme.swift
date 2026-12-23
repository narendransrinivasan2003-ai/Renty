import SwiftUI

// MARK: - Modern Airy Liquid Glass Design System

enum RentyPalette {
    static let canvasTop = Color(red: 0.95, green: 0.96, blue: 0.99)
    static let canvasBottom = Color(red: 0.91, green: 0.93, blue: 0.98)
    static let inkPrimary = Color(red: 0.08, green: 0.10, blue: 0.16)
    static let inkSecondary = Color(red: 0.40, green: 0.44, blue: 0.54)
    static let accentStart = Color(red: 0.31, green: 0.27, blue: 0.90)   // Indigo
    static let accentEnd = Color(red: 0.55, green: 0.24, blue: 0.92)     // Violet
    static let accentSoft = Color(red: 0.31, green: 0.27, blue: 0.90).opacity(0.12)
}

struct RentyLiquidBackground: View {
    var body: some View {
        ZStack {
            LinearGradient(
                colors: [RentyPalette.canvasTop, RentyPalette.canvasBottom],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            // Soft pastel aurora blobs for subtle glass refraction
            Circle()
                .fill(Color(red: 0.45, green: 0.62, blue: 1.0).opacity(0.22))
                .frame(width: 300, height: 300)
                .blur(radius: 75)
                .offset(x: -130, y: -280)

            Circle()
                .fill(Color(red: 0.72, green: 0.48, blue: 0.98).opacity(0.20))
                .frame(width: 320, height: 320)
                .blur(radius: 85)
                .offset(x: 140, y: -40)

            Circle()
                .fill(Color(red: 0.36, green: 0.82, blue: 0.94).opacity(0.18))
                .frame(width: 280, height: 280)
                .blur(radius: 80)
                .offset(x: -100, y: 320)
        }
        .allowsHitTesting(false)
    }
}

struct LiquidGlassCardModifier: ViewModifier {
    var cornerRadius: CGFloat = 22
    var fillOpacity: Double = 0.72

    func body(content: Content) -> some View {
        content
            .background(
                ZStack {
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(.ultraThinMaterial)
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .fill(Color.white.opacity(fillOpacity))
                }
            )
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(
                        LinearGradient(
                            colors: [
                                Color.white.opacity(0.95),
                                Color.white.opacity(0.45),
                                Color(red: 0.82, green: 0.86, blue: 0.96).opacity(0.5)
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        lineWidth: 1
                    )
            )
            .shadow(color: Color(red: 0.12, green: 0.16, blue: 0.32).opacity(0.08), radius: 18, x: 0, y: 8)
    }
}

struct LiquidGlassPillModifier: ViewModifier {
    var fillOpacity: Double = 0.78

    func body(content: Content) -> some View {
        content
            .background(
                ZStack {
                    Capsule()
                        .fill(.ultraThinMaterial)
                    Capsule()
                        .fill(Color.white.opacity(fillOpacity))
                }
            )
            .overlay(
                Capsule()
                    .strokeBorder(
                        LinearGradient(
                            colors: [
                                Color.white.opacity(0.95),
                                Color(red: 0.82, green: 0.86, blue: 0.96).opacity(0.55)
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        lineWidth: 1
                    )
            )
            .shadow(color: Color(red: 0.12, green: 0.16, blue: 0.32).opacity(0.07), radius: 10, x: 0, y: 4)
    }
}

struct LiquidGlassPrimaryButton: View {
    let title: String
    var isLoading: Bool = false
    var isDisabled: Bool = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                Spacer()
                if isLoading {
                    ProgressView()
                        .tint(.white)
                } else {
                    Text(title)
                        .font(.system(size: 16, weight: .semibold, design: .rounded))
                }
                Spacer()
            }
            .padding(.vertical, 15)
            .foregroundColor(.white)
            .background(
                ZStack {
                    Capsule()
                        .fill(
                            LinearGradient(
                                colors: isDisabled
                                    ? [Color.gray.opacity(0.35), Color.gray.opacity(0.25)]
                                    : [RentyPalette.accentStart, RentyPalette.accentEnd],
                                startPoint: .leading,
                                endPoint: .trailing
                            )
                        )
                    Capsule()
                        .strokeBorder(Color.white.opacity(0.35), lineWidth: 1)
                }
            )
            .shadow(
                color: isDisabled ? .clear : RentyPalette.accentStart.opacity(0.30),
                radius: 14, x: 0, y: 8
            )
        }
        .disabled(isDisabled || isLoading)
    }
}

extension View {
    func liquidGlassCard(cornerRadius: CGFloat = 22, fillOpacity: Double = 0.72) -> some View {
        modifier(LiquidGlassCardModifier(cornerRadius: cornerRadius, fillOpacity: fillOpacity))
    }

    func liquidGlassPill(fillOpacity: Double = 0.78) -> some View {
        modifier(LiquidGlassPillModifier(fillOpacity: fillOpacity))
    }
}
