import SwiftUI

// AddProductDetailsView.swift
// Exact-alignment "Include Some Details" form page. Copy into a single Swift file.

struct AddProductDetailsView: View {
    // Form state
    @State private var productName: String = ""
    @State private var brandName: String = ""
    @State private var adTitle: String = ""
    @State private var rentalPricePerDay: String = ""
    @State private var descriptionText: String = ""

    // Validation / UI state (simple)
    @State private var showingValidationAlert = false
    
    
  

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color.blue, Color.purple],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            VStack(spacing: 0) {
                // small top label (matches screenshots)
                HStack {
                    Text("")
                        .font(.caption2)
                        .foregroundColor(.gray)
                    Spacer()
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)

                // Main rounded white card
                ZStack {
                    LinearGradient(
                        colors: [Color.blue, Color.purple],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                    .ignoresSafeArea()
                    VStack(spacing: 0) {
                        // Title + divider
                        VStack(spacing: 8) {
                            Text("Include Some Details")
                                .font(.headline)
                                .fontWeight(.semibold)
                                .padding(.top, 12)

                            Divider()
                        }
                        .padding(.horizontal, 16)

                        // Form content
                        ScrollView(showsIndicators: false) {
                            VStack(alignment: .leading, spacing: 18) {
                                Group {
                                    Text("Product Name *")
                                        .font(.subheadline)
                                        .fontWeight(.semibold)
                                    RoundedTextField(text: $productName, placeholder: "Enter product name")

                                    Text("Brand Name*")
                                        .font(.subheadline)
                                        .fontWeight(.semibold)
                                    RoundedTextField(text: $brandName, placeholder: "Enter brand name")

                                    Text("Location *")
                                        .font(.subheadline)
                                        .fontWeight(.semibold)
                                    RoundedTextField(text: $adTitle, placeholder: "Enter Your City")

                                    Text("Rental Price / Day*")
                                        .font(.subheadline)
                                        .fontWeight(.semibold)
                                    RoundedTextField(text: $rentalPricePerDay, placeholder: "₹0 / Day", keyboardType: .numbersAndPunctuation)
                                }

                                Text("Describe what you are offering *")
                                    .font(.subheadline)
                                    .fontWeight(.semibold)

                                // Multiline text editor with placeholder
                                ZStack(alignment: .topLeading) {
                                    RoundedRectangle(cornerRadius: 10)
                                        .fill(Color(.systemGray6))
                                        .frame(minHeight: 120)

                                    TextEditor(text: $descriptionText)
                                        .padding(8)
                                        .frame(minHeight: 120)
                                        .background(Color.clear)
                                        .cornerRadius(10)

                                    if descriptionText.isEmpty {
                                        Text("Add details about the product, condition, pickup/drop location, rules ...")
                                            .foregroundColor(.gray)
                                            .padding(.horizontal, 14)
                                            .padding(.vertical, 12)
                                            .allowsHitTesting(false)
                                            .font(.caption)
                                    }
                                }

                                Spacer(minLength: 30)
                            }
                            .padding(.horizontal, 18)
                            .padding(.top, 14)
                            .padding(.bottom, 12)
                        }

                        // Next button
                        Button(action: {
                            if productName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                                brandName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                                adTitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                                rentalPricePerDay.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                                descriptionText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                                showingValidationAlert = true
                            } else {
                                // proceed to next screen / action
                                
                            }
                        }) {
                            Text("Next")
                                .foregroundColor(.white)
                                .fontWeight(.semibold)
                                .frame(maxWidth: .infinity)
                                .padding()
                                .background(RoundedRectangle(cornerRadius: 24).fill(Color.black))
                                .padding(.horizontal, 18)
                                .padding(.bottom, safeBottomPadding() + 8)
                        }
                        .alert(isPresented: $showingValidationAlert) {
                            Alert(title: Text("Missing fields"), message: Text("Please fill all required fields marked with *"), dismissButton: .default(Text("OK")))
                        }
                    } // VStack
                } // ZStack card
                .padding(.horizontal, 12)
                .padding(.top, 6)
            } // outer VStack
        } // ZStack
        .navigationBarHidden(true)
    }

    // safe bottom
    private func safeBottomPadding() -> CGFloat {
        let window = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .first?.windows.first
        return (window?.safeAreaInsets.bottom ?? 12)
    }
}

// Reusable rounded single-line text field
fileprivate struct RoundedTextField: View {
    @Binding var text: String
    var placeholder: String = ""
    var keyboardType: UIKeyboardType = .default

    var body: some View {
        TextField(placeholder, text: $text)
            .keyboardType(keyboardType)
            .padding(.vertical, 12)
            .padding(.horizontal, 12)
            .background(RoundedRectangle(cornerRadius: 10).fill(Color(.systemGray6)))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.black.opacity(0.06), lineWidth: 1))
    }
}

// MARK: - Preview
struct AddProductDetailsView_Previews: PreviewProvider {
    static var previews: some View {
        AddProductDetailsView()
            .previewDevice("iPhone 14 Pro")
    }
}

