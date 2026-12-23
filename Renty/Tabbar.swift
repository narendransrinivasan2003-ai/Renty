import SwiftUI

struct MainTabView: View {

    @AppStorage("userChatid") private var userChatid: String = ""
    @StateObject private var vm = CometChatViewModel()

    init() {
        let appearance = UITabBarAppearance()
        appearance.configureWithDefaultBackground()
        appearance.backgroundEffect = UIBlurEffect(style: .systemUltraThinMaterialLight)
        appearance.backgroundColor = UIColor.white.withAlphaComponent(0.65)
        UITabBar.appearance().standardAppearance = appearance
        UITabBar.appearance().scrollEdgeAppearance = appearance
    }

    var body: some View {
        TabView {
            NavigationStack {
                NewHomeScreen()
            }
            .tabItem {
                Image(systemName: "house.fill")
                Text("Home")
            }

            RootsView()
                .tabItem {
                    Image(systemName: "message.fill")
                    Text("Chats")
                }

            CombinedAddProductFlow()
                .tabItem {
                    Image(systemName: "plus.circle.fill")
                    Text("Add")
                }

            RentyMyAdsExactView()
                .tabItem {
                    Image(systemName: "doc.plaintext")
                    Text("My Ads")
                }

            ProfileSettingsView()
                .tabItem {
                    Image(systemName: "person.fill")
                    Text("Profile")
                }
        }
        .tint(RentyPalette.accentStart)
    }
}

struct MainTabView_Previews: PreviewProvider {
    static var previews: some View {
        MainTabView()
    }
}
