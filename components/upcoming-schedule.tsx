import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock } from "lucide-react"

const schedule = [
  {
    subject: "Physics Test",
    time: "10:00 AM",
    date: "Tomorrow",
    type: "test",
  },
  {
    subject: "Chemistry Class",
    time: "2:00 PM",
    date: "Tomorrow",
    type: "class",
  },
  {
    subject: "Math Assignment",
    time: "Due",
    date: "Dec 12",
    type: "assignment",
  },
]

export function UpcomingSchedule() {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Upcoming
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {schedule.map((item, index) => (
          <div key={index} className="flex items-center gap-3 rounded-lg bg-muted/50 p-2.5">
            <div
              className={`h-2 w-2 rounded-full ${
                item.type === "test" ? "bg-rose-500" : item.type === "class" ? "bg-blue-500" : "bg-amber-500"
              }`}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{item.subject}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {item.time} - {item.date}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
