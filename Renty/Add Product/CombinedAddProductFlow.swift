import SwiftUI
import PhotosUI
import UIKit
import Combine

// -------------------------------------------------
// CombinedAddProductFlow.swift (fixed names to avoid collisions)
// -------------------------------------------------

struct CombinedAddProductFlow: View {
    enum FlowStep {
        case category
        case details(selectedCategory: FlowCategory?)
        case upload(details: FlowDetailsData)
        case done
    }

    @State private var step: FlowStep = .category
    @State private var showUploadError = false
    @State private var uploadErrorMessage = ""

    @StateObject var viewModel = AddProductViewModel()
    
    @AppStorage("userEmail") private var userEmail: String = ""
    var body: some View {
            ZStack {
                RentyLiquidBackground()

                contentForStep()
                    .frame(maxWidth: .infinity, maxHeight: .infinity)

                if viewModel.isLoading {
                    Color.black.opacity(0.25)
                        .ignoresSafeArea()
                    ProgressView("Uploading product...")
                        .tint(RentyPalette.accentStart)
                        .foregroundColor(RentyPalette.inkPrimary)
                        .padding(24)
                        .liquidGlassCard(cornerRadius: 20, fillOpacity: 0.90)
                }
            }
            .alert("Upload Failed", isPresented: $showUploadError) {
                Button("OK", role: .cancel) { }
            } message: {
                Text(uploadErrorMessage)
            }
            .toolbar {
                ToolbarItem(placement: .navigationBarLeading) {
                    switch step {
                    case .details, .upload:
                        Button(action: { goBack() }) {
                            Image(systemName: "chevron.left")
                        }
                    default:
                        EmptyView()
                    }
                }
            }
            .navigationBarTitleDisplayMode(.inline)
            .navigationTitle(navigationTitle())
        
    }

    @ViewBuilder private func contentForStep() -> some View {
        switch step {
        case .category:
            FlowCategoryView { selected in
                step = .details(selectedCategory: selected)
            }
        case .details(let selectedCategory):
            FlowDetailsView(selectedCategory: selectedCategory) { details in
                step = .upload(details: details)
            } onCancel: {
                goBack()
            }
        case .upload(let details):
            FlowUploadPhotosView { images in
                guard let firstImage = images.first else {
                    uploadErrorMessage = "Please select at least one product image."
                    showUploadError = true
                    return
                }

                guard !userEmail.isEmpty else {
                    uploadErrorMessage = "User email is missing. Please log in again."
                    showUploadError = true
                    return
                }

                let categoryTitle = details.selectedCategory?.title ?? ""

                viewModel.addProduct(
                    name: details.productName,
                    location: details.location,
                    price: details.rentalPricePerDay,
                    description: details.description,
                    brandname: details.brandName,
                    type: categoryTitle,
                    useremail: userEmail,     // 🔑 from login / storage
                    image: firstImage         // 📷 first uploaded image
                ) { success, message in
                    if success {
                        NotificationCenter.default.post(name: Notification.Name("ProductAdded"), object: nil)
                        step = .done
                    } else {
                        uploadErrorMessage = message.isEmpty ? "Failed to add product." : message
                        showUploadError = true
                        print("❌ Upload failed:", message)
                    }
                }
            } onCancel: {
                goBack()
            }
        case .done:
            FlowDoneView {
                // after done, reset or navigate elsewhere
                step = .category
            }
        }
    }

    private func goBack() {
        switch step {
        case .details:
            step = .category
        case .upload(let details):
            step = .details(selectedCategory: details.selectedCategory)
        default:
            break
        }
    }

    private func navigationTitle() -> String {
        switch step {
        case .category: return ""
        case .details: return ""
        case .upload: return ""
        case .done: return "My Ads"
        }
    }
}

// -------------------------------------------------
// MARK: - Flow Models (renamed to avoid collisions)
// -------------------------------------------------

struct FlowCategory: Identifiable, Equatable {
    let id = UUID()
    let title: String
    let imageName: String?
    let subtitle: String?
}

fileprivate let flowCategories: [FlowCategory] = [
    FlowCategory(title: "Car", imageName: "Car", subtitle: "Comfort & Power"),
    FlowCategory(title: "phone", imageName: "Mobiles", subtitle: "Latest Models"),
    FlowCategory(title: "Bike", imageName: "Bike", subtitle: "Fast & Fun"),
    FlowCategory(title: "Camera", imageName: "Camera", subtitle: "Photography Gear"),
    FlowCategory(title: "Laptop", imageName: "Laptop", subtitle: "Work & Play"),
    FlowCategory(title: "Fashion", imageName: "Fashion", subtitle: "Trendy Items")
]

struct FlowDetailsData {
    var selectedCategory: FlowCategory?
    var productName: String
    var brandName: String
    var location: String
    var rentalPricePerDay: String
    var description: String
}

// -------------------------------------------------
// MARK: - Category Step (FlowCategoryView)
// -------------------------------------------------

private struct FlowCategoryView: View {
    var onContinue: (_ selected: FlowCategory?) -> Void

    @State private var selectedCategoryId: UUID? = nil

    private let columns = [ GridItem(.flexible(), spacing: 16), GridItem(.flexible(), spacing: 16) ]
    
    @StateObject var viewModel = ProductViewModel()

    var body: some View {
        VStack(spacing: 14) {
            // Header
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Add Product")
                        .font(.system(size: 26, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)
                    Text("What are you offering?")
                        .font(.subheadline)
                        .foregroundColor(RentyPalette.inkSecondary)
                }
                Spacer()
                Text("Step 1 of 3")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(RentyPalette.accentStart)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .liquidGlassPill(fillOpacity: 0.85)
            }
            .padding(.horizontal, 20)
            .padding(.top, 10)

            ScrollView(showsIndicators: false) {
                LazyVGrid(columns: columns, spacing: 14) {
                    ForEach(flowCategories, id: \.id) { cat in
                        FlowCategoryCard(category: cat, isSelected: selectedCategoryId == cat.id)
                            .onTapGesture {
                                withAnimation(.spring(response: 0.28, dampingFraction: 0.78)) {
                                    selectedCategoryId = (selectedCategoryId == cat.id) ? nil : cat.id
                                }
                            }
                    }
                }
                .padding(.horizontal, 18)
                .padding(.vertical, 6)
            }

            VStack(spacing: 10) {
                if let sel = flowCategories.first(where: { $0.id == selectedCategoryId }) {
                    HStack(spacing: 10) {
                        Image(systemName: "checkmark.seal.fill")
                            .foregroundColor(RentyPalette.accentStart)
                        Text("Selected: \(sel.title)")
                            .font(.subheadline.weight(.semibold))
                            .foregroundColor(RentyPalette.inkPrimary)
                        Spacer()
                    }
                    .padding(.horizontal, 6)
                } else {
                    Text("Choose a category to continue")
                        .font(.caption)
                        .foregroundColor(RentyPalette.inkSecondary)
                }

                LiquidGlassPrimaryButton(
                    title: "Continue",
                    isDisabled: selectedCategoryId == nil
                ) {
                    let sel = flowCategories.first(where: { $0.id == selectedCategoryId })
                    onContinue(sel)
                }
            }
            .padding(16)
            .liquidGlassCard(cornerRadius: 24, fillOpacity: 0.82)
            .padding(.horizontal, 16)
            .padding(.bottom, 12)
        }
    }
}

private struct FlowCategoryCard: View {
    let category: FlowCategory
    let isSelected: Bool

    var body: some View {
        VStack(spacing: 10) {
            ZStack {
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(Color(red: 0.93, green: 0.95, blue: 0.99))
                    .frame(height: 128)

                if let name = category.imageName, UIImage(named: name) != nil {
                    Image(name)
                        .resizable()
                        .scaledToFill()
                        .frame(height: 128)
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                } else {
                    Image(systemName: "photo")
                        .resizable()
                        .scaledToFit()
                        .frame(width: 48, height: 48)
                        .foregroundColor(RentyPalette.inkSecondary)
                }
            }

            VStack(alignment: .leading, spacing: 3) {
                Text(category.title)
                    .font(.subheadline.weight(.bold))
                    .foregroundColor(RentyPalette.inkPrimary)
                if let sub = category.subtitle {
                    Text(sub)
                        .font(.caption)
                        .foregroundColor(RentyPalette.inkSecondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(10)
        .liquidGlassCard(cornerRadius: 20, fillOpacity: isSelected ? 0.95 : 0.72)
        .overlay(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
                .strokeBorder(isSelected ? RentyPalette.accentStart : Color.clear, lineWidth: 2)
        )
    }
}

// -------------------------------------------------
// MARK: - Details Step (FlowDetailsView)
// -------------------------------------------------

private struct FlowDetailsView: View {
    let selectedCategory: FlowCategory?
    var onDone: (_ details: FlowDetailsData) -> Void
    var onCancel: () -> Void

    @State private var productName: String = ""
    @State private var brandName: String = ""
    @State private var locationText: String = ""
    @State private var rentalPricePerDay: String = ""
    @State private var descriptionText: String = ""
    @State private var showingValidationAlert = false

    var body: some View {
        VStack(spacing: 14) {
            HStack {
                Button(action: onCancel) {
                    Image(systemName: "chevron.left")
                        .font(.headline)
                        .foregroundColor(RentyPalette.inkPrimary)
                        .padding(10)
                        .liquidGlassPill(fillOpacity: 0.85)
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text("Include Details")
                        .font(.system(size: 22, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)
                    Text(selectedCategory?.title ?? "Product")
                        .font(.caption)
                        .foregroundColor(RentyPalette.inkSecondary)
                }
                Spacer()
                Text("Step 2 of 3")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(RentyPalette.accentStart)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .liquidGlassPill(fillOpacity: 0.85)
            }
            .padding(.horizontal, 16)
            .padding(.top, 10)

            ScrollView(showsIndicators: false) {
                VStack(alignment: .leading, spacing: 16) {
                    Group {
                        Text("Product Name *").font(.subheadline.weight(.semibold)).foregroundColor(RentyPalette.inkPrimary)
                        RoundedTextField(text: $productName, placeholder: "Enter product name")

                        Text("Brand Name *").font(.subheadline.weight(.semibold)).foregroundColor(RentyPalette.inkPrimary)
                        RoundedTextField(text: $brandName, placeholder: "Enter brand name")

                        Text("Location *").font(.subheadline.weight(.semibold)).foregroundColor(RentyPalette.inkPrimary)
                        RoundedTextField(text: $locationText, placeholder: "Enter your city")

                        Text("Rental Price / Day *").font(.subheadline.weight(.semibold)).foregroundColor(RentyPalette.inkPrimary)
                        RoundedTextField(text: $rentalPricePerDay, placeholder: "₹0 / Day", keyboardType: .numbersAndPunctuation)
                    }

                    Text("Describe what you are offering *").font(.subheadline.weight(.semibold)).foregroundColor(RentyPalette.inkPrimary)

                    ZStack(alignment: .topLeading) {
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .fill(Color.white.opacity(0.85))
                            .frame(minHeight: 110)
                            .overlay(
                                RoundedRectangle(cornerRadius: 14, style: .continuous)
                                    .strokeBorder(Color(red: 0.85, green: 0.88, blue: 0.95), lineWidth: 1)
                            )
                        TextEditor(text: $descriptionText)
                            .scrollContentBackground(.hidden)
                            .foregroundColor(RentyPalette.inkPrimary)
                            .padding(8)
                            .frame(minHeight: 110)
                        if descriptionText.isEmpty {
                            Text("Add details about condition, pickup/drop location, rules...")
                                .foregroundColor(RentyPalette.inkSecondary)
                                .padding(.horizontal, 14)
                                .padding(.vertical, 12)
                                .allowsHitTesting(false)
                                .font(.caption)
                        }
                    }
                }
                .padding(18)
                .liquidGlassCard(cornerRadius: 24, fillOpacity: 0.78)
                .padding(.horizontal, 16)
            }

            LiquidGlassPrimaryButton(title: "Next") {
                if productName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                    brandName.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                    locationText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                    rentalPricePerDay.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
                    descriptionText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    showingValidationAlert = true
                } else {
                    let details = FlowDetailsData(
                        selectedCategory: selectedCategory,
                        productName: productName,
                        brandName: brandName,
                        location: locationText,
                        rentalPricePerDay: rentalPricePerDay,
                        description: descriptionText
                    )
                    onDone(details)
                }
            }
            .padding(.horizontal, 18)
            .padding(.bottom, 14)
            .alert(isPresented: $showingValidationAlert) {
                Alert(title: Text("Missing fields"), message: Text("Please fill all required fields marked with *"), dismissButton: .default(Text("OK")))
            }
        }
    }

    private func safeBottomPadding() -> CGFloat {
        let window = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .first?.windows.first
        return (window?.safeAreaInsets.bottom ?? 12)
    }
}

fileprivate struct RoundedTextField: View {
    @Binding var text: String
    var placeholder: String = ""
    var keyboardType: UIKeyboardType = .default

    var body: some View {
        TextField(placeholder, text: $text)
            .foregroundColor(RentyPalette.inkPrimary)
            .keyboardType(keyboardType)
            .padding(.vertical, 13)
            .padding(.horizontal, 14)
            .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Color.white.opacity(0.85)))
            .overlay(RoundedRectangle(cornerRadius: 14, style: .continuous).stroke(Color(red: 0.85, green: 0.88, blue: 0.95), lineWidth: 1))
    }
}

// -------------------------------------------------
// MARK: - Upload Photos Step (FlowUploadPhotosView)
// -------------------------------------------------

private struct FlowUploadPhotosView: View {
    var onDone: (_ images: [UIImage]) -> Void
    var onCancel: () -> Void

    @State private var images: [UIImage] = []
    @State private var showingPicker = false
    @State private var showingCamera = false
    @State private var selectedIndex: Int = 0

    var body: some View {
        VStack(spacing: 14) {
            HStack {
                Button(action: onCancel) {
                    Image(systemName: "chevron.left")
                        .font(.headline)
                        .foregroundColor(RentyPalette.inkPrimary)
                        .padding(10)
                        .liquidGlassPill(fillOpacity: 0.85)
                }

                Text("Upload Photos")
                    .font(.system(size: 22, weight: .bold, design: .rounded))
                    .foregroundColor(RentyPalette.inkPrimary)

                Spacer()

                Text("Step 3 of 3")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(RentyPalette.accentStart)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 6)
                    .liquidGlassPill(fillOpacity: 0.85)
            }
            .padding(.horizontal, 16)
            .padding(.top, 10)

            VStack(spacing: 16) {
                ZStack {
                    if images.isEmpty {
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .strokeBorder(style: StrokeStyle(lineWidth: 1.5, dash: [6]))
                            .foregroundColor(RentyPalette.accentStart.opacity(0.35))
                            .frame(height: 220)
                            .overlay(
                                VStack(spacing: 10) {
                                    Image(systemName: "photo.on.rectangle.angled")
                                        .font(.system(size: 42))
                                        .foregroundColor(RentyPalette.accentStart)
                                    Text("No photo selected")
                                        .foregroundColor(RentyPalette.inkSecondary)
                                        .font(.subheadline)
                                }
                            )
                    } else {
                        TabView(selection: $selectedIndex) {
                            ForEach(Array(images.enumerated()), id: \.offset) { idx, ui in
                                Image(uiImage: ui)
                                    .resizable()
                                    .scaledToFill()
                                    .tag(idx)
                                    .frame(height: 220)
                                    .clipped()
                                    .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                            }
                        }
                        .tabViewStyle(PageTabViewStyle(indexDisplayMode: .automatic))
                        .frame(height: 220)
                    }
                }

                HStack(spacing: 14) {
                    Button(action: { showingCamera = true }) {
                        HStack(spacing: 8) {
                            Image(systemName: "camera.fill")
                            Text("Camera")
                        }
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(.white)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .background(
                            RoundedRectangle(cornerRadius: 14, style: .continuous)
                                .fill(LinearGradient(colors: [RentyPalette.accentStart, RentyPalette.accentEnd], startPoint: .leading, endPoint: .trailing))
                        )
                    }

                    Button(action: { showingPicker = true }) {
                        HStack(spacing: 8) {
                            Image(systemName: "photo.on.rectangle.angled")
                            Text("Gallery")
                        }
                        .font(.subheadline.weight(.semibold))
                        .foregroundColor(RentyPalette.inkPrimary)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 12)
                        .liquidGlassPill(fillOpacity: 0.88)
                    }
                }

                if !images.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(Array(images.enumerated()), id: \.offset) { idx, ui in
                                ThumbnailView(image: ui, isSelected: idx == selectedIndex)
                                    .onTapGesture { withAnimation { selectedIndex = idx } }
                            }
                        }
                    }
                    .frame(height: 82)
                }

                Text("Tip: Add clear photos showing product from different angles.")
                    .font(.caption)
                    .foregroundColor(RentyPalette.inkSecondary)
            }
            .padding(18)
            .liquidGlassCard(cornerRadius: 24, fillOpacity: 0.78)
            .padding(.horizontal, 16)

            Spacer()

            HStack(spacing: 12) {
                Button(action: { onCancel() }) {
                    Text("Back")
                        .fontWeight(.semibold)
                        .foregroundColor(RentyPalette.inkPrimary)
                        .padding(.vertical, 15)
                        .frame(maxWidth: .infinity)
                        .liquidGlassPill(fillOpacity: 0.85)
                }

                LiquidGlassPrimaryButton(title: "Publish Ad") {
                    onDone(images)
                }
            }
            .padding(.horizontal, 18)
            .padding(.bottom, 14)
        }
        .sheet(isPresented: $showingPicker) {
            PhotoPicker(selectedImages: $images, maxSelection: 8)
        }
        .sheet(isPresented: $showingCamera) {
            CameraPicker(capturedImage: Binding(get: { images.first }, set: { newImage in
                if let img = newImage {
                    images.insert(img, at: 0)
                    selectedIndex = 0
                }
            }))
        }
    }

    private func safeBottomPadding() -> CGFloat {
        let window = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .first?.windows.first
        return (window?.safeAreaInsets.bottom ?? 12)
    }
}

private struct ThumbnailView: View {
    let image: UIImage
    let isSelected: Bool

    var body: some View {
        Image(uiImage: image)
            .resizable()
            .scaledToFill()
            .frame(width: 72, height: 72)
            .clipped()
            .cornerRadius(8)
            .overlay(RoundedRectangle(cornerRadius: 8).stroke(isSelected ? Color.blue : Color.clear, lineWidth: 3))
            .shadow(color: Color.black.opacity(0.06), radius: 3, x: 0, y: 2)
    }
}

// Photo picker wrapper (PHPicker)
fileprivate struct PhotoPicker: UIViewControllerRepresentable {
    @Binding var selectedImages: [UIImage]
    var maxSelection: Int = 6

    func makeUIViewController(context: Context) -> PHPickerViewController {
        var config = PHPickerConfiguration(photoLibrary: .shared())
        config.filter = .images
        config.selectionLimit = maxSelection
        let picker = PHPickerViewController(configuration: config)
        picker.delegate = context.coordinator
        return picker
    }
    func updateUIViewController(_ uiViewController: PHPickerViewController, context: Context) { }

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    final class Coordinator: NSObject, PHPickerViewControllerDelegate {
        let parent: PhotoPicker
        init(_ parent: PhotoPicker) { self.parent = parent }

        func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
            picker.dismiss(animated: true)
            guard !results.isEmpty else { return }

            DispatchQueue.global(qos: .userInitiated).async {
                var loadedImages: [UIImage] = []
                let group = DispatchGroup()

                for result in results {
                    group.enter()
                    result.itemProvider.loadObject(ofClass: UIImage.self) { reading, error in
                        defer { group.leave() }
                        if let image = reading as? UIImage {
                            loadedImages.append(image)
                        }
                    }
                }

                group.notify(queue: .main) {
                    self.parent.selectedImages = loadedImages
                }
            }
        }
    }
}

// Camera wrapper (UIImagePicker)
fileprivate struct CameraPicker: UIViewControllerRepresentable {
    @Binding var capturedImage: UIImage?

    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController()
      //  picker.sourceType = .camera
        if UIImagePickerController.isSourceTypeAvailable(.camera) {
               picker.sourceType = .camera
           } else {
               picker.sourceType = .photoLibrary   // fallback (Simulator safe)
           }
        picker.delegate = context.coordinator
        picker.allowsEditing = true
        return picker
    }
    func updateUIViewController(_ uiViewController: UIImagePickerController, context: Context) { }

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    final class Coordinator: NSObject, UINavigationControllerDelegate, UIImagePickerControllerDelegate {
        let parent: CameraPicker
        init(_ parent: CameraPicker) { self.parent = parent }

        func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey : Any]) {
            if let edited = info[.editedImage] as? UIImage {
                parent.capturedImage = edited
            } else if let original = info[.originalImage] as? UIImage {
                parent.capturedImage = original
            }
            picker.dismiss(animated: true)
        }
        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
            picker.dismiss(animated: true)
        }
    }
}

// -------------------------------------------------
// MARK: - Done / Status Step (FlowDoneView)
// -------------------------------------------------

private struct FlowDoneView: View {
    var onDone: () -> Void
    @State private var animate = false
    @State private var showMyAds = false

    var body: some View {
        ZStack {
            RentyLiquidBackground()

            VStack(spacing: 24) {
                Spacer()

                VStack(spacing: 18) {
                    ZStack {
                        Circle()
                            .fill(Color.green.opacity(0.14))
                            .frame(width: animate ? 150 : 120, height: animate ? 150 : 120)
                        Circle()
                            .fill(LinearGradient(colors: [Color.green, Color.mint], startPoint: .topLeading, endPoint: .bottomTrailing))
                            .frame(width: 86, height: 86)
                        Image(systemName: "checkmark")
                            .font(.system(size: 36, weight: .bold))
                            .foregroundColor(.white)
                    }
                    .animation(.spring(response: 0.5, dampingFraction: 0.7), value: animate)

                    Text("Success!")
                        .font(.system(size: 26, weight: .bold, design: .rounded))
                        .foregroundColor(RentyPalette.inkPrimary)

                    Text("Your ad is now live for renters nearby.")
                        .font(.subheadline)
                        .foregroundColor(RentyPalette.inkSecondary)
                        .multilineTextAlignment(.center)

                    HStack(spacing: 12) {
                        Button(action: { showMyAds = true }) {
                            HStack(spacing: 6) {
                                Image(systemName: "eye")
                                Text("View Ad")
                            }
                            .font(.subheadline.weight(.semibold))
                            .foregroundColor(RentyPalette.inkPrimary)
                            .padding(.vertical, 14)
                            .frame(maxWidth: .infinity)
                            .liquidGlassPill(fillOpacity: 0.88)
                        }

                        LiquidGlassPrimaryButton(title: "Done") {
                            onDone()
                        }
                    }
                    .padding(.top, 8)
                }
                .padding(24)
                .liquidGlassCard(cornerRadius: 28, fillOpacity: 0.82)
                .padding(.horizontal, 20)

                Spacer()
            }
        }
        .onAppear { animate = true }
        .navigationBarHidden(true)
        .sheet(isPresented: $showMyAds) {
            NavigationStack {
                RentyMyAdsExactView()
                    .toolbar {
                        ToolbarItem(placement: .navigationBarLeading) {
                            Button("Close") {
                                showMyAds = false
                            }
                            .foregroundColor(RentyPalette.accentStart)
                        }
                    }
            }
        }
    }

    private func safeBottomPadding() -> CGFloat {
        let window = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .first?.windows.first
        return (window?.safeAreaInsets.bottom ?? 12)
    }
}

// -------------------------------------------------
// MARK: - Preview
// -------------------------------------------------

struct CombinedAddProductFlow_Previews: PreviewProvider {
    static var previews: some View {
        CombinedAddProductFlow()
    }
}
