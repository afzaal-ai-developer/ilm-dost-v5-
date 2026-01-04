import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const subjects = [
  { name: "Physics", progress: 75, color: "bg-blue-500" },
  { name: "Chemistry", progress: 62, color: "bg-emerald-500" },
  { name: "Mathematics", progress: 88, color: "bg-amber-500" },
  { name: "Biology", progress: 45, color: "bg-rose-500" },
  { name: "English", progress: 70, color: "bg-purple-500" },
]

export function SubjectProgress() {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Subject Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {subjects.map((subject) => (
          <div key={subject.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground">{subject.name}</span>
              <span className="text-muted-foreground">{subject.progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full ${subject.color} transition-all`}
                style={{ width: `${subject.progress}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
