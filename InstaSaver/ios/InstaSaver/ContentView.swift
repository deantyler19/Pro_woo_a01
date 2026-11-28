import SwiftUI
import AVKit

struct ContentView: View {
    @StateObject private var vm = DownloaderViewModel()
    @AppStorage("serverURL") private var serverURL = ""
    @State private var showSettings = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    linkField
                    actionButton
                    statusView
                    if case .saved(let file) = vm.state {
                        VideoPlayer(player: AVPlayer(url: file))
                            .aspectRatio(9.0 / 16.0, contentMode: .fit)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                        ShareLink(item: file) { Label("공유", systemImage: "square.and.arrow.up") }
                    }
                }
                .padding()
            }
            .navigationTitle("InstaSaver")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { showSettings = true } label: { Image(systemName: "gearshape") }
                }
            }
            .sheet(isPresented: $showSettings) { SettingsView() }
            .onAppear { if serverURL.isEmpty { showSettings = true } }
        }
    }

    private var linkField: some View {
        HStack {
            TextField("인스타그램 영상/릴스 링크", text: $vm.link)
                .keyboardType(.URL)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .textFieldStyle(.roundedBorder)
                .submitLabel(.go)
                .onSubmit { vm.start() }
            PasteButton(payloadType: String.self) { strings in
                if let s = strings.first { Task { @MainActor in vm.link = s } }
            }
            .labelStyle(.iconOnly)
        }
    }

    private var actionButton: some View {
        Group {
            if vm.isBusy {
                Button(role: .cancel) { vm.cancel() } label: {
                    Text("취소").frame(maxWidth: .infinity)
                }
                .buttonStyle(.bordered)
            } else {
                Button { vm.start() } label: {
                    Label("다운로드", systemImage: "arrow.down.circle.fill").frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .disabled(vm.link.trimmingCharacters(in: .whitespaces).isEmpty)
            }
        }
        .controlSize(.large)
    }

    @ViewBuilder
    private var statusView: some View {
        switch vm.state {
        case .idle:
            EmptyView()
        case .resolving:
            HStack { ProgressView(); Text("영상 정보를 가져오는 중…") }
        case .downloading(let p):
            VStack {
                ProgressView(value: p)
                Text("다운로드 중 \(Int(p * 100))%").font(.footnote).foregroundStyle(.secondary)
            }
        case .saved:
            Label("사진 앱에 저장했어요", systemImage: "checkmark.circle.fill").foregroundStyle(.green)
        case .failed(let msg):
            Label(msg, systemImage: "exclamationmark.triangle.fill").foregroundStyle(.red)
        }
    }
}
