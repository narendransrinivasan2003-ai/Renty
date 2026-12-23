import SwiftUI

struct LoginView: View {

    @State private var showPassword: Bool = false
    @State private var rememberMe: Bool = true
    @State private var showAlert = false

    @StateObject private var vm = LoginViewModel()

    @AppStorage("LoginView") private var isLoggedIn: Bool = false
    @AppStorage("username") private var userName: String = ""
    @AppStorage("userEmail") private var userEmail: String = ""
    @AppStorage("userGender") private var userGender: String = ""

    var body: some View {
        ZStack {
            RentyLiquidBackground()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 22) {
                    Spacer().frame(height: 28)

                    Image("Renty_logo")
                        .resizable()
                        .scaledToFill()
                        .frame(width: 96, height: 96)
                        .clipShape(Circle())
                        .overlay(Circle().strokeBorder(Color.white, lineWidth: 2))
                        .shadow(color: RentyPalette.accentStart.opacity(0.20), radius: 14, x: 0, y: 8)

                    VStack(spacing: 6) {
                        Text("Welcome Back")
                            .font(.system(size: 28, weight: .bold, design: .rounded))
                            .foregroundColor(RentyPalette.inkPrimary)
                        Text("Sign in to your Renty account")
                            .font(.subheadline)
                            .foregroundColor(RentyPalette.inkSecondary)
                    }

                    // Liquid Glass Form Card
                    VStack(spacing: 16) {
                        HStack(spacing: 12) {
                            Image(systemName: "envelope.fill")
                                .foregroundColor(RentyPalette.accentStart)
                            TextField("Email / Phone Number", text: $vm.email)
                                .foregroundColor(RentyPalette.inkPrimary)
                                .keyboardType(.emailAddress)
                                .textInputAutocapitalization(.never)
                                .autocorrectionDisabled(true)
                        }
                        .padding(.vertical, 14)
                        .padding(.horizontal, 16)
                        .background(Color.white.opacity(0.85))
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 16, style: .continuous)
                                .strokeBorder(Color(red: 0.85, green: 0.88, blue: 0.95), lineWidth: 1)
                        )

                        HStack(spacing: 12) {
                            Image(systemName: "lock.fill")
                                .foregroundColor(RentyPalette.accentStart)
                            Group {
                                if showPassword {
                                    TextField("Password", text: $vm.password)
                                } else {
                                    SecureField("Password", text: $vm.password)
                                }
                            }
                            .foregroundColor(RentyPalette.inkPrimary)
                            .textInputAutocapitalization(.never)

                            Button(action: { showPassword.toggle() }) {
                                Image(systemName: showPassword ? "eye.fill" : "eye.slash.fill")
                                    .foregroundColor(RentyPalette.inkSecondary)
                            }
                        }
                        .padding(.vertical, 14)
                        .padding(.horizontal, 16)
                        .background(Color.white.opacity(0.85))
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 16, style: .continuous)
                                .strokeBorder(Color(red: 0.85, green: 0.88, blue: 0.95), lineWidth: 1)
                        )

                        HStack {
                            Button(action: { rememberMe.toggle() }) {
                                HStack(spacing: 8) {
                                    ZStack {
                                        RoundedRectangle(cornerRadius: 6, style: .continuous)
                                            .fill(rememberMe ? RentyPalette.accentStart : Color.white)
                                            .frame(width: 20, height: 20)
                                            .overlay(
                                                RoundedRectangle(cornerRadius: 6, style: .continuous)
                                                    .stroke(rememberMe ? RentyPalette.accentStart : Color.gray.opacity(0.4), lineWidth: 1)
                                            )

                                        if rememberMe {
                                            Image(systemName: "checkmark")
                                                .font(.system(size: 11, weight: .bold))
                                                .foregroundColor(.white)
                                        }
                                    }

                                    Text("Remember Me")
                                        .font(.system(size: 13))
                                        .foregroundColor(RentyPalette.inkSecondary)
                                }
                            }
                            .buttonStyle(.plain)

                            Spacer()

                            Button(action: {
                                print("Forgot password tapped")
                            }) {
                                Text("Forgot Password?")
                                    .font(.system(size: 13, weight: .semibold))
                                    .foregroundColor(RentyPalette.accentStart)
                            }
                        }

                        LiquidGlassPrimaryButton(title: "Login", isLoading: vm.isLoading) {
                            vm.login { success, message in
                                if success {
                                    userName = vm.user?.full_name ?? "User"
                                    userEmail = vm.user?.email ?? "User"
                                    userGender = vm.user?.gender ?? ""
                                    vm.isLoggedIn = true
                                    isLoggedIn = true
                                } else {
                                    vm.isLoggedIn = false
                                    showAlert = true
                                    print(message)
                                }
                            }
                        }
                        .padding(.top, 4)
                    }
                    .padding(22)
                    .liquidGlassCard(cornerRadius: 28, fillOpacity: 0.72)
                    .padding(.horizontal, 20)

                    HStack(spacing: 6) {
                        Text("Don't have an account?")
                            .font(.system(size: 15))
                            .foregroundColor(RentyPalette.inkSecondary)

                        NavigationLink(destination: SignUpView()) {
                            Text("Sign Up")
                                .font(.system(size: 15, weight: .bold))
                                .foregroundColor(RentyPalette.accentStart)
                        }
                        .buttonStyle(.plain)
                    }
                    .padding(.top, 4)

                    Spacer().frame(height: 24)
                }
            }
            .alert("Renty", isPresented: $showAlert) {
                Button("OK", role: .cancel) {}
            } message: {
                Text(vm.errorMessage ?? "")
            }
            .navigationDestination(isPresented: $vm.isLoggedIn) {
                RootView()
                    .navigationBarBackButtonHidden(true)
            }
        }
        .navigationBarHidden(true)
    }
}

// MARK: - Validators

func isValidEmail(_ email: String) -> Bool {
    let regex = "[A-Z0-9a-z._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}"
    return NSPredicate(format: "SELF MATCHES %@", regex).evaluate(with: email)
}

func isValidPhone(_ phone: String) -> Bool {
    let regex = "^[0-9]{10}$"
    return NSPredicate(format: "SELF MATCHES %@", regex).evaluate(with: phone)
}

struct LoginView_Previews: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            LoginView()
        }
    }
}
