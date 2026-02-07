import { useState, useMemo } from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowRight, Users, UserPlus, Shield, Eye, User, Mail, Phone,
  Trash2, ClipboardList, CheckCircle2, Clock, AlertCircle, ChevronDown
} from "lucide-react";

const roleLabels: Record<string, string> = {
  owner: "المالك",
  admin: "مدير",
  member: "عضو",
  viewer: "مشاهد",
};

const roleColors: Record<string, string> = {
  owner: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  admin: "bg-[var(--nasaq-bg-light)] text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  member: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  viewer: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const statusLabels: Record<string, string> = {
  pending: "بانتظار القبول",
  accepted: "مقبول",
  declined: "مرفوض",
};

export default function EventMembers() {
  const params = useParams<{ eventId: string }>();
  const eventId = Number(params.eventId);
  const { toast } = useToast();
  const utils = trpc.useUtils();

  const { data: members, isLoading } = trpc.events.getEventMembers.useQuery({ eventId });
  const { data: tasks } = trpc.events.getEventTasks.useQuery({ eventId });

  const addMemberMutation = trpc.events.addMember.useMutation({
    onSuccess: () => {
      utils.events.getEventMembers.invalidate({ eventId });
      toast({ title: "تم إضافة العضو بنجاح" });
      setShowAddDialog(false);
      setNewMember({ name: "", email: "", phone: "", role: "member" });
    },
  });

  const removeMemberMutation = trpc.events.removeMember.useMutation({
    onSuccess: () => {
      utils.events.getEventMembers.invalidate({ eventId });
      toast({ title: "تم حذف العضو" });
    },
  });

  const updateRoleMutation = trpc.events.updateMemberRole.useMutation({
    onSuccess: () => {
      utils.events.getEventMembers.invalidate({ eventId });
      toast({ title: "تم تحديث الدور" });
    },
  });

  const assignTaskMutation = trpc.events.assignTaskToMember.useMutation({
    onSuccess: () => {
      utils.events.getEventMembers.invalidate({ eventId });
      utils.events.getEventTasksWithAssignees.invalidate({ eventId });
      toast({ title: "تم إسناد المهمة بنجاح وإرسال إشعار للعضو" });
      setShowAssignDialog(false);
    },
  });

  const unassignTaskMutation = trpc.events.unassignTask.useMutation({
    onSuccess: () => {
      utils.events.getEventMembers.invalidate({ eventId });
      utils.events.getEventTasksWithAssignees.invalidate({ eventId });
      toast({ title: "تم إلغاء الإسناد" });
    },
  });

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [newMember, setNewMember] = useState({ name: "", email: "", phone: "", role: "member" });

  // المهام غير المسندة
  const unassignedTasks = useMemo(() => {
    if (!tasks || !members) return [];
    const assignedTaskIds = new Set(
      members.flatMap(m => m.assignedTasks.map((t: any) => t.taskId))
    );
    return tasks.filter((t: any) => !assignedTaskIds.has(t.id));
  }, [tasks, members]);

  // إحصائيات
  const stats = useMemo(() => {
    if (!members) return { total: 0, admins: 0, members: 0, viewers: 0 };
    return {
      total: members.length,
      admins: members.filter(m => m.role === "admin" || m.role === "owner").length,
      members: members.filter(m => m.role === "member").length,
      viewers: members.filter(m => m.role === "viewer").length,
    };
  }, [members]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900" dir="rtl">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href={`/mahfal/events/${eventId}`}>
                <Button variant="ghost" size="icon"><ArrowRight className="h-5 w-5" /></Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold">فريق التنظيم</h1>
                <p className="text-sm text-muted-foreground">{stats.total} عضو</p>
              </div>
            </div>
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2"><UserPlus className="h-4 w-4" /> إضافة عضو</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>إضافة عضو جديد</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-4">
                  <Input
                    placeholder="الاسم *"
                    value={newMember.name}
                    onChange={e => setNewMember(prev => ({ ...prev, name: e.target.value }))}
                  />
                  <Input
                    placeholder="البريد الإلكتروني"
                    type="email"
                    value={newMember.email}
                    onChange={e => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                  />
                  <Input
                    placeholder="رقم الهاتف"
                    value={newMember.phone}
                    onChange={e => setNewMember(prev => ({ ...prev, phone: e.target.value }))}
                  />
                  <Select value={newMember.role} onValueChange={v => setNewMember(prev => ({ ...prev, role: v }))}>
                    <SelectTrigger><SelectValue placeholder="الدور" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">مدير</SelectItem>
                      <SelectItem value="member">عضو</SelectItem>
                      <SelectItem value="viewer">مشاهد</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    className="w-full"
                    disabled={!newMember.name || addMemberMutation.isPending}
                    onClick={() => addMemberMutation.mutate({
                      eventId,
                      invitedName: newMember.name,
                      invitedEmail: newMember.email || undefined,
                      invitedPhone: newMember.phone || undefined,
                      role: newMember.role as any,
                    })}
                  >
                    {addMemberMutation.isPending ? "جاري الإضافة..." : "إضافة"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">إجمالي الأعضاء</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Shield className="h-8 w-8 mx-auto text-[var(--nasaq-primary)] mb-2" />
              <div className="text-2xl font-bold">{stats.admins}</div>
              <div className="text-sm text-muted-foreground">مديرون</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <User className="h-8 w-8 mx-auto text-blue-600 mb-2" />
              <div className="text-2xl font-bold">{stats.members}</div>
              <div className="text-sm text-muted-foreground">أعضاء</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Eye className="h-8 w-8 mx-auto text-gray-500 mb-2" />
              <div className="text-2xl font-bold">{stats.viewers}</div>
              <div className="text-sm text-muted-foreground">مشاهدون</div>
            </CardContent>
          </Card>
        </div>

        {/* Members List */}
        <div className="space-y-4">
          {members?.map((member: any) => (
            <Card key={member.id} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-lg font-bold text-primary">
                        {(member.invitedName || "?").charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-lg">{member.invitedName}</h3>
                        <Badge className={roleColors[member.role || "member"]}>
                          {roleLabels[member.role || "member"]}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {statusLabels[member.status || "pending"]}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground flex-wrap">
                        {member.invitedEmail && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5" /> {member.invitedEmail}
                          </span>
                        )}
                        {member.invitedPhone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" /> {member.invitedPhone}
                          </span>
                        )}
                      </div>

                      {/* Assigned Tasks */}
                      {member.assignedTasks && member.assignedTasks.length > 0 && (
                        <div className="mt-3 space-y-1.5">
                          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                            <ClipboardList className="h-3.5 w-3.5" />
                            المهام المسندة ({member.assignedTasks.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {member.assignedTasks.map((task: any) => {
                              const assignStatusColors: Record<string, string> = {
                                pending: "border-amber-200 bg-amber-50",
                                accepted: "border-blue-200 bg-blue-50",
                                in_progress: "border-indigo-200 bg-indigo-50",
                                completed: "border-green-200 bg-green-50",
                                declined: "border-red-200 bg-red-50",
                              };
                              const assignStatusLabels: Record<string, string> = {
                                pending: "بانتظار القبول",
                                accepted: "مقبولة",
                                in_progress: "قيد التنفيذ",
                                completed: "مكتملة",
                                declined: "مرفوضة",
                              };
                              const aStatus = task.assignmentStatus || task.taskStatus || "pending";
                              return (
                                <div key={task.id} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm border ${assignStatusColors[aStatus] || "bg-muted/50"}`}>
                                  {aStatus === "completed" ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                                  ) : aStatus === "in_progress" ? (
                                    <Clock className="h-3.5 w-3.5 text-[var(--nasaq-primary)]" />
                                  ) : aStatus === "declined" ? (
                                    <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                                  ) : aStatus === "accepted" ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
                                  ) : (
                                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                                  )}
                                  <span>{task.taskName}</span>
                                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                    {assignStatusLabels[aStatus] || aStatus}
                                  </Badge>
                                  {task.isPartial && (
                                    <span className="text-[10px] text-[var(--nasaq-primary)]">جزئي {task.partialPercentage || 0}%</span>
                                  )}
                                  <button
                                    onClick={() => unassignTaskMutation.mutate({ assignmentId: task.id })}
                                    className="text-red-400 hover:text-red-600 mr-1"
                                    title="إلغاء الإسناد"
                                  >
                                    ×
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {member.role !== "owner" && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedMemberId(member.id);
                            setShowAssignDialog(true);
                          }}
                          className="gap-1"
                        >
                          <ClipboardList className="h-3.5 w-3.5" /> إسناد مهمة
                        </Button>
                        <Select
                          value={member.role || "member"}
                          onValueChange={v => updateRoleMutation.mutate({ memberId: member.id, role: v as any })}
                        >
                          <SelectTrigger className="w-24 h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">مدير</SelectItem>
                            <SelectItem value="member">عضو</SelectItem>
                            <SelectItem value="viewer">مشاهد</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => {
                            if (confirm("هل تريد حذف هذا العضو؟")) {
                              removeMemberMutation.mutate({ memberId: member.id });
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {(!members || members.length === 0) && (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-semibold mb-2">لا يوجد أعضاء بعد</h3>
                <p className="text-muted-foreground mb-4">أضف أعضاء فريق التنظيم لإدارة المهام بشكل أفضل</p>
                <Button onClick={() => setShowAddDialog(true)} className="gap-2">
                  <UserPlus className="h-4 w-4" /> إضافة أول عضو
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Assign Task Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>إسناد مهمة</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              اختر مهمة لإسنادها إلى{" "}
              <strong>{members?.find(m => m.id === selectedMemberId)?.invitedName}</strong>
            </p>
            {unassignedTasks.length > 0 ? (
              <>
                <Select value={selectedTaskId} onValueChange={setSelectedTaskId}>
                  <SelectTrigger><SelectValue placeholder="اختر مهمة" /></SelectTrigger>
                  <SelectContent>
                    {unassignedTasks.map((task: any) => (
                      <SelectItem key={task.id} value={String(task.id)}>
                        {task.name} ({task.category || "عام"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  className="w-full"
                  disabled={!selectedTaskId || !selectedMemberId || assignTaskMutation.isPending}
                  onClick={() => {
                    if (selectedMemberId && selectedTaskId) {
                      const member = members?.find(m => m.id === selectedMemberId);
                      assignTaskMutation.mutate({
                        taskId: Number(selectedTaskId),
                        eventId,
                        memberId: selectedMemberId,
                        assignedToUserId: member?.userId || 0,
                      });
                    }
                  }}
                >
                  {assignTaskMutation.isPending ? "جاري الإسناد..." : "إسناد المهمة"}
                </Button>
              </>
            ) : (
              <p className="text-center text-muted-foreground py-4">جميع المهام مسندة بالفعل</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
