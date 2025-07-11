import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  UserPlus, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Star, 
  Trophy,
  Plus,
  Check,
  X,
  RotateCcw
} from "lucide-react";
import type { User as UserType, Chore } from "@shared/schema";

export default function Home() {
  const { user, switchUser, isParent, isKid } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("chores");
  const [filter, setFilter] = useState("all");

  // Form states
  const [choreName, setChoreName] = useState("");
  const [chorePoints, setChorePoints] = useState("");
  const [assignToId, setAssignToId] = useState("");

  // Fetch data
  const { data: users = [] } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  const { data: chores = [], isLoading: choresLoading } = useQuery<Chore[]>({
    queryKey: ["/api/chores"],
  });

  const { data: leaderboard = [] } = useQuery<UserType[]>({
    queryKey: ["/api/leaderboard"],
  });

  // Mutations
  const createChoreMutation = useMutation({
    mutationFn: async (data: { name: string; points: number; assignedToId: number; createdById: number }) => {
      const response = await apiRequest("POST", "/api/chores", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chores"] });
      setChoreName("");
      setChorePoints("");
      setAssignToId("");
      toast({ title: "Success", description: "Chore created successfully!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create chore", variant: "destructive" });
    },
  });

  const updateChoreStatusMutation = useMutation({
    mutationFn: async (data: { id: number; status: string; userId: number; rejectionReason?: string }) => {
      const response = await apiRequest("PATCH", `/api/chores/${data.id}/status`, {
        status: data.status,
        userId: data.userId,
        rejectionReason: data.rejectionReason,
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/chores"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      
      if (variables.status === "approved") {
        toast({ 
          title: "Points Awarded!", 
          description: `Chore approved and points awarded!`,
          className: "bg-green-50 border-green-200"
        });
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update chore", variant: "destructive" });
    },
  });

  const deleteChoreM = useMutation({
    mutationFn: async (choreId: number) => {
      await apiRequest("DELETE", `/api/chores/${choreId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chores"] });
      toast({ title: "Success", description: "Chore deleted successfully!" });
    },
  });

  const kids = users.filter(u => u.role === "kid");

  const handleCreateChore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !choreName || !chorePoints || !assignToId) return;

    createChoreMutation.mutate({
      name: choreName,
      points: parseInt(chorePoints),
      assignedToId: parseInt(assignToId),
      createdById: user.id,
    });
  };

  const handleCompleteChore = (choreId: number) => {
    if (!user) return;
    updateChoreStatusMutation.mutate({
      id: choreId,
      status: "completed",
      userId: user.id,
    });
  };

  const handleApproveChore = (choreId: number) => {
    if (!user) return;
    updateChoreStatusMutation.mutate({
      id: choreId,
      status: "approved",
      userId: user.id,
    });
  };

  const handleRejectChore = (choreId: number) => {
    if (!user) return;
    const reason = prompt("Please provide a reason for rejection:");
    if (reason !== null) {
      updateChoreStatusMutation.mutate({
        id: choreId,
        status: "rejected",
        userId: user.id,
        rejectionReason: reason,
      });
    }
  };

  const handleRetryChore = (choreId: number) => {
    if (!user) return;
    updateChoreStatusMutation.mutate({
      id: choreId,
      status: "pending",
      userId: user.id,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="bg-gray-100 text-gray-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "completed":
        return <Badge className="bg-yellow-500 text-white"><Clock className="w-3 h-3 mr-1" />Awaiting Approval</Badge>;
      case "approved":
        return <Badge className="bg-green-600 text-white"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return null;
    }
  };

  const getPointsBadge = (points: number, status: string) => {
    const bgColor = status === "approved" ? "bg-green-600" : "bg-yellow-500";
    return (
      <Badge className={`${bgColor} text-white`}>
        <Star className="w-3 h-3 mr-1" />{points} pts
      </Badge>
    );
  };

  const filteredChores = chores.filter(chore => {
    if (filter === "all") return true;
    return chore.status === filter;
  });

  const getUserName = (userId: number | null) => {
    if (!userId) return "Unknown";
    const foundUser = users.find(u => u.id === userId);
    return foundUser?.name || "Unknown";
  };

  // User selection for role switching
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md mx-4">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Family Chores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Label>Select your role:</Label>
            <div className="grid grid-cols-1 gap-2">
              {users.map((u) => (
                <Button
                  key={u.id}
                  onClick={() => switchUser(u)}
                  variant="outline"
                  className="flex items-center justify-between p-4 h-auto"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                      u.role === 'parent' ? 'bg-blue-600' : 'bg-green-600'
                    }`}>
                      {u.name[0]}
                    </div>
                    <div className="text-left">
                      <div className="font-medium">{u.name}</div>
                      <div className="text-sm text-gray-500 capitalize">{u.role}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{u.points}</div>
                    <div className="text-xs text-gray-500">points</div>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Family Chores</h1>
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                <Button
                  size="sm"
                  variant={isParent ? "default" : "ghost"}
                  className={isParent ? "bg-blue-600 text-white" : "text-gray-600"}
                  onClick={() => {
                    const parent = users.find(u => u.role === "parent");
                    if (parent) switchUser(parent);
                  }}
                >
                  <User className="w-4 h-4 mr-1" />
                  Parent
                </Button>
                <Button
                  size="sm"
                  variant={isKid ? "default" : "ghost"}
                  className={isKid ? "bg-green-600 text-white" : "text-gray-600"}
                  onClick={() => {
                    if (kids.length > 0) switchUser(kids[0]);
                  }}
                >
                  <UserPlus className="w-4 h-4 mr-1" />
                  Kid
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">Your Points</div>
                <div className="text-xl font-bold text-gray-900">{user.points}</div>
              </div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                user.role === 'parent' ? 'bg-blue-600' : 'bg-green-600'
              }`}>
                {user.name[0]}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-transparent h-auto p-0">
              <TabsTrigger 
                value="chores" 
                className="py-4 px-1 border-b-2 border-transparent font-medium text-sm data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 rounded-none"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Chores
              </TabsTrigger>
              <TabsTrigger 
                value="leaderboard"
                className="py-4 px-1 border-b-2 border-transparent font-medium text-sm data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 rounded-none"
              >
                <Trophy className="w-4 h-4 mr-2" />
                Leaderboard
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsContent value="chores" className="space-y-6">
            {/* Create Chore Form (Parent Only) */}
            {isParent && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Plus className="w-5 h-5 text-blue-600 mr-2" />
                    Create New Chore
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateChore} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <Label htmlFor="choreName">Chore Name</Label>
                        <Input
                          id="choreName"
                          value={choreName}
                          onChange={(e) => setChoreName(e.target.value)}
                          placeholder="e.g., Clean your room"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="chorePoints">Points</Label>
                        <Input
                          id="chorePoints"
                          type="number"
                          min="1"
                          max="100"
                          value={chorePoints}
                          onChange={(e) => setChorePoints(e.target.value)}
                          placeholder="10"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="assignTo">Assign to</Label>
                      <Select value={assignToId} onValueChange={setAssignToId} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a kid..." />
                        </SelectTrigger>
                        <SelectContent>
                          {kids.map((kid) => (
                            <SelectItem key={kid.id} value={kid.id.toString()}>
                              {kid.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      type="submit" 
                      disabled={createChoreMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Chore
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Chores List */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900">
                  All Chores
                  <span className="text-sm font-normal text-gray-500 ml-2">
                    ({filteredChores.length} total)
                  </span>
                </h2>

                <div className="flex space-x-2">
                  {["all", "pending", "completed", "approved"].map((f) => (
                    <Button
                      key={f}
                      size="sm"
                      variant={filter === f ? "default" : "outline"}
                      onClick={() => setFilter(f)}
                      className="text-xs"
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {choresLoading ? (
                <div className="text-center py-8 text-gray-500">Loading chores...</div>
              ) : filteredChores.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <div className="text-gray-500">No chores found</div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredChores.map((chore) => (
                    <Card key={chore.id} className={`
                      ${chore.status === 'completed' ? 'border-yellow-200' : ''}
                      ${chore.status === 'approved' ? 'border-green-200' : ''}
                      ${chore.status === 'rejected' ? 'border-red-200' : ''}
                    `}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="text-base font-medium text-gray-900">{chore.name}</h3>
                              {getStatusBadge(chore.status)}
                              {getPointsBadge(chore.points, chore.status)}
                            </div>
                            <div className="text-sm text-gray-500">
                              Assigned to: <span className="font-medium">{getUserName(chore.assignedToId)}</span>
                              {chore.completedById && (
                                <>
                                  {" • "}Completed by: <span className="font-medium">{getUserName(chore.completedById)}</span>
                                </>
                              )}
                              {chore.approvedById && (
                                <>
                                  {" • "}Approved by: <span className="font-medium">{getUserName(chore.approvedById)}</span>
                                </>
                              )}
                            </div>
                            {chore.status === 'rejected' && chore.rejectionReason && (
                              <div className="mt-1 text-sm text-red-600">
                                <XCircle className="w-4 h-4 inline mr-1" />
                                Reason: {chore.rejectionReason}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            {/* Kid actions */}
                            {isKid && chore.assignedToId === user.id && chore.status === 'pending' && (
                              <Button 
                                onClick={() => handleCompleteChore(chore.id)}
                                disabled={updateChoreStatusMutation.isPending}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Mark Done
                              </Button>
                            )}

                            {/* Retry button for rejected chores */}
                            {isKid && chore.assignedToId === user.id && chore.status === 'rejected' && (
                              <Button 
                                onClick={() => handleRetryChore(chore.id)}
                                disabled={updateChoreStatusMutation.isPending}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <RotateCcw className="w-4 h-4 mr-1" />
                                Try Again
                              </Button>
                            )}

                            {/* Parent actions */}
                            {isParent && chore.status === 'completed' && (
                              <div className="flex space-x-2">
                                <Button 
                                  onClick={() => handleApproveChore(chore.id)}
                                  disabled={updateChoreStatusMutation.isPending}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <Check className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button 
                                  onClick={() => handleRejectChore(chore.id)}
                                  disabled={updateChoreStatusMutation.isPending}
                                  variant="outline"
                                >
                                  <X className="w-4 h-4 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            )}

                            {/* Delete button for parents */}
                            {isParent && (
                              <Button
                                onClick={() => deleteChoreM.mutate(chore.id)}
                                variant="ghost"
                                size="sm"
                                className="text-gray-400 hover:text-red-600"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="leaderboard">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Trophy className="w-5 h-5 text-yellow-500 mr-2" />
                    Family Leaderboard
                  </CardTitle>
                  <div className="text-sm text-gray-500">
                    Updated: Just now
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {leaderboard.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">No rankings available</div>
                ) : (
                  leaderboard.map((kid, index) => (
                    <div
                      key={kid.id}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        index === 0 
                          ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200' 
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-white ${
                          index === 0 ? 'bg-yellow-400' : 
                          index === 1 ? 'bg-gray-400' : 'bg-amber-600'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {kid.name[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{kid.name}</div>
                          <div className="text-sm text-gray-600">
                            Kid • Active member
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900">{kid.points}</div>
                        <div className="text-sm text-gray-600">points</div>
                      </div>
                    </div>
                  ))
                )}

                {/* Family Stats */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h3 className="text-md font-semibold text-gray-900 mb-4">Family Stats</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900">{chores.length}</div>
                      <div className="text-sm text-gray-600">Total Chores</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {chores.filter(c => c.status === 'approved').length}
                      </div>
                      <div className="text-sm text-gray-600">Completed</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {leaderboard.reduce((sum, kid) => sum + kid.points, 0)}
                      </div>
                      <div className="text-sm text-gray-600">Points Awarded</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
