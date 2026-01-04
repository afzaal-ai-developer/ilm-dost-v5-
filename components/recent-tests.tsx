import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronRight, FileText } from "lucide-react"

const tests = [
  {
    subject: "Physics",
    topic: "Electromagnetism",
    score: 85,
    total: 100,
    date: "Dec 8, 2025",
    status: "passed",
  },
  {
    subject: "Chemistry",
    topic: "Organic Chemistry",
    score: 72,
    total: 100,
    date: "Dec 6, 2025",
    status: "passed",
  },
  {
    subject: "Mathematics",
    topic: "Calculus - Integration",
    score: 68,
    total: 100,
    date: "Dec 4, 2025",
    status: "passed",
  },
  {
    subject: "Biology",
    topic: "Cell Division",
    score: 45,
    total: 100,
    date: "Dec 2, 2025",
    status: "needs-improvement",
  },
]

export function RecentTests() {
  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Recent Tests</CardTitle>
        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
          View All <ChevronRight className="h-3 w-3" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tests.map((test, index) => (
            <div
              key={index}
              className="flex items-center gap-3 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-3 transition-colors hover:bg-muted/50"
            >
              <div className="hidden xs:flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-muted">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-foreground text-xs sm:text-sm">{test.subject}</p>
                  <Badge
                    variant={test.status === "passed" ? "default" : "destructive"}
                    className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0"
                  >
                    {test.status === "passed" ? "Passed" : "Review"}
                  </Badge>
                </div>
                <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{test.topic}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-semibold text-foreground text-sm sm:text-base">
                  {test.score}/{test.total}
                </p>
                <p className="text-[10px] sm:text-xs text-muted-foreground">{test.date}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
