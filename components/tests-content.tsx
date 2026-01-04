"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Search, Play, Clock, FileText, CheckCircle2, XCircle, ChevronRight, Filter } from "lucide-react"
import { AppHeader } from "@/components/app-header"

const availableTests = [
  {
    id: 1,
    subject: "Physics",
    topic: "Electromagnetism",
    questions: 30,
    duration: "45 min",
    difficulty: "Medium",
  },
  {
    id: 2,
    subject: "Chemistry",
    topic: "Organic Chemistry - Alkanes",
    questions: 25,
    duration: "35 min",
    difficulty: "Easy",
  },
  {
    id: 3,
    subject: "Mathematics",
    topic: "Integration Techniques",
    questions: 20,
    duration: "40 min",
    difficulty: "Hard",
  },
  {
    id: 4,
    subject: "Biology",
    topic: "Cell Division & Mitosis",
    questions: 35,
    duration: "50 min",
    difficulty: "Medium",
  },
]

const completedTests = [
  {
    id: 1,
    subject: "Physics",
    topic: "Newton's Laws",
    score: 85,
    total: 100,
    date: "Dec 8, 2025",
    status: "passed",
    timeTaken: "38 min",
  },
  {
    id: 2,
    subject: "Chemistry",
    topic: "Periodic Table",
    score: 72,
    total: 100,
    date: "Dec 6, 2025",
    status: "passed",
    timeTaken: "42 min",
  },
  {
    id: 3,
    subject: "Mathematics",
    topic: "Differentiation",
    score: 92,
    total: 100,
    date: "Dec 4, 2025",
    status: "passed",
    timeTaken: "35 min",
  },
  {
    id: 4,
    subject: "Biology",
    topic: "Genetics",
    score: 45,
    total: 100,
    date: "Dec 2, 2025",
    status: "failed",
    timeTaken: "48 min",
  },
]

const subjectColors: Record<string, string> = {
  Physics: "bg-blue-100 text-blue-700",
  Chemistry: "bg-emerald-100 text-emerald-700",
  Mathematics: "bg-amber-100 text-amber-700",
  Biology: "bg-rose-100 text-rose-700",
}

export function TestsContent() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header with mobile nav */}
      <div className="flex flex-col gap-4">
        <AppHeader title="Tests" subtitle="Practice tests based on Punjab Board syllabus" showSearch={false} />
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tests..."
              className="w-full pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 bg-transparent">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Quick Stats - 2 cols on mobile, 4 on larger */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-foreground">36</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Total Tests</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-emerald-600">32</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Passed</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-foreground">78%</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Avg Score</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-foreground">92%</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Best Score</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="available" className="space-y-4">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="available" className="flex-1 sm:flex-none text-xs sm:text-sm">
            Available
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex-1 sm:flex-none text-xs sm:text-sm">
            Completed
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="flex-1 sm:flex-none text-xs sm:text-sm">
            Scheduled
          </TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-3 sm:space-y-4">
          <div className="grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-2">
            {availableTests.map((test) => (
              <Card key={test.id} className="border-border hover:shadow-md transition-shadow">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-start justify-between mb-2 sm:mb-3">
                    <Badge className={`${subjectColors[test.subject]} text-xs`}>{test.subject}</Badge>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        test.difficulty === "Hard"
                          ? "border-rose-200 text-rose-700"
                          : test.difficulty === "Medium"
                            ? "border-amber-200 text-amber-700"
                            : "border-emerald-200 text-emerald-700"
                      }`}
                    >
                      {test.difficulty}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 text-sm sm:text-base">{test.topic}</h3>
                  <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                    <span className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      {test.questions} Qs
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      {test.duration}
                    </span>
                  </div>
                  <Button className="w-full gap-2 text-sm">
                    <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Start Test
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card className="border-border">
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {completedTests.map((test) => (
                  <div
                    key={test.id}
                    className="flex items-center gap-2 sm:gap-4 p-3 sm:p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div
                      className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full shrink-0 ${
                        test.status === "passed" ? "bg-emerald-100" : "bg-rose-100"
                      }`}
                    >
                      {test.status === "passed" ? (
                        <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-rose-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-foreground text-xs sm:text-sm">{test.topic}</p>
                        <Badge className={`${subjectColors[test.subject]} text-[10px] sm:text-xs`} variant="secondary">
                          {test.subject}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-sm text-muted-foreground">
                        <span>{test.date}</span>
                        <span className="hidden sm:inline">Time: {test.timeTaken}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`text-lg sm:text-xl font-bold ${
                          test.status === "passed" ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {test.score}%
                      </p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">
                        {test.score}/{test.total}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 hidden sm:flex">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled">
          <Card className="border-border">
            <CardContent className="p-6 sm:p-8 text-center">
              <div className="mx-auto mb-4 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-muted">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-1 text-sm sm:text-base">No Scheduled Tests</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mb-4">
                You don't have any upcoming scheduled tests
              </p>
              <Button>Schedule a Test</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
