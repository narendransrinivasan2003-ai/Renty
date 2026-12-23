import SwiftUI

struct AddProductCategoryAlt: Identifiable {
    let id = UUID()
    let title: String
    let imageName: String? 
    let subtitle: String?
}

fileprivate let altCategories: [AddProductCategoryAlt] = [
    AddProductCategoryAlt(title: "Car", imageName: "Car", subtitle: "Comfort & Power"),
    AddProductCategoryAlt(title: "P  hone", imageName: "Mobiles", subtitle: "Latest Models"),
    AddProductCategoryAlt(title: "Bike", imageName: "Bike", subtitle: "Fast & Fun"),
    AddProductCategoryAlt(title: "Camera", imageName: "Camera", subtitle: "Photography Gear"),
    AddProductCategoryAlt(title: "Laptop", imageName: "Laptop", subtitle: "Work & Play"),
    AddProductCategoryAlt(title: "Fashion", imageName: "Fashion", subtitle: "Trendy Items")
]

struct AddProductAltView: View {
    @State private var selectedCategory: UUID? = nil

    // two columns card grid
    private let columns = [
        GridItem(.flexible(), spacing: 16),
        GridItem(.flexible(), spacing: 16)
    ]

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color.blue, Color.purple],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            VStack(spacing: 0) {
                // small top spacer label
                HStack {
                    Text("")
                        .font(.caption2)
                        .foregroundColor(.gray)
                    Spacer()
                }
                .padding(.horizontal, 16)
                .padding(.top, 8)

                // Card container
                ZStack {
                    RoundedRectangle(cornerRadius: 22)
                        .fill(Color.white)
                        .ignoresSafeArea(edges: .top)
                        

                    VStack(spacing: 18) {
                        // Header title
                        VStack(spacing: 6) {
                            Text("Add Product")
                                .font(.headline)
                                .fontWeight(.semibold)
                            Divider()
                        }
                        .padding(.top, 12)

                        // Intro text
                        Text("What are you offering?")
                            .font(.title3)
                            .fontWeight(.bold)
                            .padding(.top, 2)

                        // Card grid with larger preview images
                        ScrollView {
                            LazyVGrid(columns: columns, spacing: 16) {
                                ForEach(altCategories) { cat in
                                    CategoryCard(category: cat,
                                                 isSelected: selectedCategory == cat.id)
                                        .onTapGesture {
                                            if selectedCategory == cat.id { selectedCategory = nil } else { selectedCategory = cat.id }
                                        }
                                }
                            }
                            .padding(.horizontal, 18)
                            .padding(.top, 8)
                            .padding(.bottom, 18)
                        }
                        .frame(maxHeight: 420)

                        // Selected label + continue button
                        VStack(spacing: 10) {
                            if let sel = altCategories.first(where: { $0.id == selectedCategory }) {
                                HStack(spacing: 12) {
                                    Image(systemName: "checkmark.seal.fill")
                                        .foregroundColor(.green)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text("Selected")
                                            .font(.caption)
                                            .foregroundColor(.gray)
                                        Text(sel.title)
                                            .font(.subheadline)
                                            .fontWeight(.semibold)
                                    }
                                    Spacer()
                                }
                                .padding(.horizontal, 18)
                            } else {
                                HStack {
                                    Spacer()
                                    Text("Choose a category to continue")
                                        .font(.caption)
                                        .foregroundColor(.gray)
                                    Spacer()
                                }
                            }

                            Button(action: {
                                // continue with selected category
                            }) {
                                HStack {
                                    Spacer()
                                    Text("Continue")
                                        .fontWeight(.semibold)
                                        .padding(.vertical, 12)
                                    Spacer()
                                }
                                .background(RoundedRectangle(cornerRadius: 14).fill(selectedCategory == nil ? Color.gray.opacity(0.4) : Color.black))
                                .foregroundColor(.white)
                            }
                            .padding(.horizontal, 18)
                            .disabled(selectedCategory == nil)
                        }

                        Spacer()
                    }
                    .padding(.vertical, 12)
                }
                .padding(.horizontal, 12)
                .padding(.top, 6)
            }
        }
        .navigationBarHidden(true)
    }
}

// MARK: - Category Card View
private struct CategoryCard: View {
    let category: AddProductCategoryAlt
    let isSelected: Bool

    var body: some View {
        VStack(spacing: 10) {
            ZStack {
                RoundedRectangle(cornerRadius: 14)
                    .fill(Color(.systemGray6))
                    .frame(height: 140)
                    .shadow(color: Color.black.opacity(isSelected ? 0.14 : 0.04), radius: isSelected ? 10 : 4, x: 0, y: 4)
                    .overlay(
                        RoundedRectangle(cornerRadius: 14)
                            .stroke(isSelected ? Color.blue : Color.clear, lineWidth: 3)
                    )

                if let name = category.imageName, UIImage(named: name) != nil {
                    Image(name)
                        .resizable()
                        .scaledToFill()
                        .frame(height: 140)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                        .overlay(
                            LinearGradient(gradient: Gradient(colors: [Color.black.opacity(0.0), Color.black.opacity(0.18)]),
                                           startPoint: .center, endPoint: .bottom)
                                .clipShape(RoundedRectangle(cornerRadius: 14))
                        )
                } else {
                    // fallback large icon
                    Image(systemName: "photo")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 56, height: 56)
                        .foregroundColor(.black.opacity(0.5))
                }
            }

            VStack(spacing: 4) {
                Text(category.title)
                    .font(.subheadline)
                    .fontWeight(.semibold)
                if let sub = category.subtitle {
                    Text(sub)
                        .font(.caption)
                        .foregroundColor(.gray)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

// MARK: - Preview
struct AddProductAltView_Previews: PreviewProvider {
    static var previews: some View {
        Group {
            NavigationView { AddProductAltView() }
                
        }
    }
}

