import SwiftUI

struct SignUpView: View {

    @StateObject private var vm = SignupViewModel()

    @State private var showPassword = false
    @State private var alertMessage = ""
    @State private var showAlert = false
    @State private var isSigningUp = false

    let genderOptions = ["Male", "Female", "Other"]

    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ZStack {
            RentyLiquidBackground()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 18) {
                    Spacer().frame(height: 12)

                    Image("Renty_logo")
                        .resizable()
                        .scaledToFill()
                        .frame(width: 88, height: 88)
                        .clipShape(Circle())
                        .overlay(Circle().strokeBorder(Color.white, lineWidth: 2))
                        .shadow(color: RentyPalette.accentStart.opacity(0.20), radius: 12, x: 0, y: 6)

                    VStack(spacing: 4) {
                        Text("Create Account")
                            .font(.system(size: 26, weight: .bold, design: .rounded))
                            .foregroundColor(RentyPalette.inkPrimary)
                        Text("Join Renty to list and rent items")
                            .font(.subheadline)
                            .foregroundColor(RentyPalette.inkSecondary)
                    }

                    VStack(spacing: 14) {
                        GlassInputField(
                            icon: "person.fill",
                            placeholder: "Full Name",
                            text: $vm.fullname
                        )

                        GlassInputField(
                            icon: "envelope.fill",
                            placeholder: "Email Address",
                            text: $vm.email,
                            keyboard: .emailAddress,
                            autocapitalization: .never
                        )

                        GlassInputField(
                            icon: "phone.fill",
                            placeholder: "Phone Number",
                            text: $vm.phonenumber,
                            keyboard: .phonePad,
                            autocapitalization: .never
                        )

                        Menu {
                            ForEach(genderOptions, id: \.self) { option in
                                Button(option) {
                                    vm.gender = option
                                }
                            }
                        } label: {
                            HStack(spacing: 12) {
                                Image(systemName: "person.2.fill")
                                    .foregroundColor(RentyPalette.accentStart)
                                Text(vm.gender)
                                    .foregroundColor(vm.gender == "Select Gender" ? RentyPalette.inkSecondary : RentyPalette.inkPrimary)
                                Spacer()
                                Image(systemName: "chevron.down")
                                    .font(.caption)
                                    .foregroundColor(RentyPalette.inkSecondary)
                            }
                            .padding(.vertical, 14)
                            .padding(.horizontal, 16)
                            .background(Color.white.opacity(0.85))
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 16, style: .continuous)
                                    .strokeBorder(Color(red: 0.85, green: 0.88, blue: 0.95), lineWidth: 1)
                            )
                        }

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

                            Button {
                                showPassword.toggle()
                            } label: {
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

                        LiquidGlassPrimaryButton(title: "Sign Up", isLoading: isSigningUp) {
                            isSigningUp = true
                            vm.signup { success, message in
                                isSigningUp = false
                                alertMessage = message
                                showAlert = true

                                if success {
                                    dismiss()
                                }
                            }
                        }
                        .padding(.top, 4)
                    }
                    .padding(22)
                    .liquidGlassCard(cornerRadius: 28, fillOpacity: 0.72)
                    .padding(.horizontal, 20)

                    Spacer().frame(height: 24)
                }
            }
        }
        .alert("Signup", isPresented: $showAlert) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(alertMessage)
        }
    }
}

fileprivate struct GlassInputField: View {
    let icon: String
    let placeholder: String
    @Binding var text: String
    var keyboard: UIKeyboardType = .default
    var autocapitalization: TextInputAutocapitalization = .sentences

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: icon)
                .foregroundColor(RentyPalette.accentStart)
            TextField(placeholder, text: $text)
                .foregroundColor(RentyPalette.inkPrimary)
                .keyboardType(keyboard)
                .textInputAutocapitalization(autocapitalization)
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
    }
}

struct SignUpView_Previews: PreviewProvider {
    static var previews: some View {
        SignUpView()
    }
}
