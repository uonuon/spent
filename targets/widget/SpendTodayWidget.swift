import WidgetKit
import SwiftUI
import AppIntents

// MARK: - Shared Constants

private let suiteName = "group.app.dotcraft.spent"
private let amountKey = "widget_spend_amount"
private let symbolKey = "widget_currency_symbol"
private let expensesKey = "widget_expenses_json"

// MARK: - UserDefaults Helpers

private func sharedDefaults() -> UserDefaults? {
    UserDefaults(suiteName: suiteName)
}

private func readAmount() -> Double {
    guard let str = sharedDefaults()?.string(forKey: amountKey) else { return 0 }
    return Double(str) ?? 0
}

private func readSymbol() -> String {
    sharedDefaults()?.string(forKey: symbolKey) ?? "$"
}

private func writeAmount(_ amount: Double) {
    let defaults = sharedDefaults()
    defaults?.set(String(format: "%.2f", amount), forKey: amountKey)
}

/// Append a quick-add expense to the shared JSON array so the app can sync it.
private func appendWidgetExpense(amount: Double) {
    let defaults = sharedDefaults()
    let now = Date().timeIntervalSince1970 * 1000 // ms like JS Date.now()
    let id = "\(Int(now))_w\(Int.random(in: 1000...9999))"

    // Build expense dict matching the app's Expense type
    let expense: [String: Any] = [
        "id": id,
        "label": "Quick Add",
        "amount": amount,
        "timestamp": now,
        "fromWidget": true,
    ]

    // Read existing array
    var expenses: [[String: Any]] = []
    if let raw = defaults?.string(forKey: expensesKey),
       let data = raw.data(using: .utf8),
       let parsed = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] {
        expenses = parsed
    }

    expenses.insert(expense, at: 0)

    // Write back as JSON string
    if let jsonData = try? JSONSerialization.data(withJSONObject: expenses),
       let jsonString = String(data: jsonData, encoding: .utf8) {
        defaults?.set(jsonString, forKey: expensesKey)
    }
}

// MARK: - Timeline Entry

struct SpendEntry: TimelineEntry {
    let date: Date
    let amount: String
    let currencySymbol: String
}

// MARK: - Timeline Provider

struct SpendProvider: TimelineProvider {
    func placeholder(in context: Context) -> SpendEntry {
        SpendEntry(date: Date(), amount: "0.00", currencySymbol: "$")
    }

    func getSnapshot(in context: Context, completion: @escaping (SpendEntry) -> Void) {
        completion(readEntry())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SpendEntry>) -> Void) {
        let entry = readEntry()
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 30, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }

    private func readEntry() -> SpendEntry {
        let amount = sharedDefaults()?.string(forKey: amountKey) ?? "0.00"
        let symbol = readSymbol()
        return SpendEntry(date: Date(), amount: amount, currencySymbol: symbol)
    }
}

// MARK: - App Intent: Add Expense from Widget

struct AddExpenseIntent: AppIntent {
    static var title: LocalizedStringResource = "Add Quick Expense"
    static var description: IntentDescription = "Add a preset amount to today's spending"

    @Parameter(title: "Amount")
    var amount: Double

    init() {
        self.amount = 0
    }

    init(amount: Double) {
        self.amount = amount
    }

    func perform() async throws -> some IntentResult {
        let current = readAmount()
        let newTotal = current + amount
        writeAmount(newTotal)
        appendWidgetExpense(amount: amount)
        WidgetCenter.shared.reloadTimelines(ofKind: "SpendTodayWidget")
        return .result()
    }
}

// MARK: - Widget Views

/// Small widget — display only
struct SpendSmallView: View {
    var entry: SpendProvider.Entry

    private let green = Color(red: 0.086, green: 0.639, blue: 0.247) // #16a34a

    var body: some View {
        VStack(spacing: 6) {
            HStack(alignment: .firstTextBaseline, spacing: 2) {
                Text(entry.currencySymbol)
                    .font(.system(size: 24, weight: .semibold, design: .rounded))
                    .foregroundStyle(green.opacity(0.7))
                    .widgetAccentable()

                Text(entry.amount)
                    .font(.system(size: 36, weight: .bold, design: .rounded))
                    .foregroundStyle(green)
                    .widgetAccentable()
            }
            .minimumScaleFactor(0.5)
            .lineLimit(1)

            Text("Spent Today")
                .font(.system(size: 14, weight: .medium, design: .rounded))
                .foregroundStyle(green.opacity(0.6))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    @ViewBuilder
    static func background() -> some View {
        LinearGradient(
            colors: [
                Color(red: 0.94, green: 0.99, blue: 0.96),
                Color(red: 0.86, green: 0.97, blue: 0.90)
            ],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }
}

/// Medium widget — display + quick-add buttons
struct SpendMediumView: View {
    var entry: SpendProvider.Entry

    private let green = Color(red: 0.086, green: 0.639, blue: 0.247) // #16a34a

    var body: some View {
        HStack(spacing: 0) {
            // Left: total display
            VStack(spacing: 4) {
                HStack(alignment: .firstTextBaseline, spacing: 2) {
                    Text(entry.currencySymbol)
                        .font(.system(size: 28, weight: .semibold, design: .rounded))
                        .foregroundStyle(green.opacity(0.7))
                        .widgetAccentable()

                    Text(entry.amount)
                        .font(.system(size: 40, weight: .bold, design: .rounded))
                        .foregroundStyle(green)
                        .widgetAccentable()
                }
                .minimumScaleFactor(0.4)
                .lineLimit(1)

                Text("Spent Today")
                    .font(.system(size: 13, weight: .medium, design: .rounded))
                    .foregroundStyle(green.opacity(0.6))
            }
            .frame(maxWidth: .infinity)

            // Divider
            Rectangle()
                .fill(.quaternary)
                .frame(width: 1)
                .padding(.vertical, 8)

            // Right: quick-add buttons
            VStack(spacing: 6) {
                HStack(spacing: 6) {
                    quickAddButton(amount: 1, label: "+1")
                    quickAddButton(amount: 5, label: "+5")
                    quickAddButton(amount: 10, label: "+10")
                }

                // Custom button — opens the app
                Link(destination: URL(string: "spent://add")!) {
                    Text("+ Custom")
                        .font(.system(size: 13, weight: .semibold, design: .rounded))
                        .foregroundStyle(.white)
                        .frame(maxWidth: .infinity)
                        .frame(height: 32)
                        .background(green, in: RoundedRectangle(cornerRadius: 8))
                }
            }
            .frame(maxWidth: .infinity)
            .padding(.leading, 8)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    @ViewBuilder
    private func quickAddButton(amount: Double, label: String) -> some View {
        Button(intent: AddExpenseIntent(amount: amount)) {
            Text(label)
                .font(.system(size: 14, weight: .bold, design: .rounded))
                .foregroundStyle(green)
                .frame(maxWidth: .infinity)
                .frame(height: 32)
                .background(
                    green.opacity(0.12),
                    in: RoundedRectangle(cornerRadius: 8)
                )
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Main Widget View

struct SpendTodayWidgetView: View {
    var entry: SpendProvider.Entry

    @Environment(\.widgetFamily) var family

    var body: some View {
        Group {
            switch family {
            case .systemSmall:
                SpendSmallView(entry: entry)
            default:
                SpendMediumView(entry: entry)
            }
        }
        .containerBackground(for: .widget) {
            SpendSmallView.background()
        }
    }
}

// MARK: - Widget Configuration

struct SpendTodayWidget: Widget {
    let kind: String = "SpendTodayWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: SpendProvider()) { entry in
            SpendTodayWidgetView(entry: entry)
        }
        .configurationDisplayName("Spent Today")
        .description("Track spending at a glance. Quick-add from the medium widget.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// MARK: - Previews

#Preview("Small", as: .systemSmall) {
    SpendTodayWidget()
} timeline: {
    SpendEntry(date: .now, amount: "42.50", currencySymbol: "$")
}

#Preview("Medium", as: .systemMedium) {
    SpendTodayWidget()
} timeline: {
    SpendEntry(date: .now, amount: "42.50", currencySymbol: "$")
}
