package io.elephantchess.servicelayer.dto.admin

data class OverviewTrendResponse(val gamesOver3: PeriodTrends, val puzzles: PeriodTrends) {
    data class PeriodTrends(val last7Days: TrendValue, val last30Days: TrendValue)

    data class TrendValue(val latest: Int, val previous: Int)
}
