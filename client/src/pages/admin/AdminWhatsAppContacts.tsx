/**
 * ═══════════════════════════════════════════════════════════════
 * 👥 جهات اتصال واتساب — إدارة جهات الاتصال والمجموعات
 * ═══════════════════════════════════════════════════════════════
 */
import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Users, Plus, Search, Trash2, Phone, User, FolderOpen,
  Upload, UserPlus, Tag, Palette,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminWhatsAppContacts() {
  const [tab, setTab] = useState("contacts");
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [showAddContact, setShowAddContact] = useState(false);
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);

  // ─── Data ───
  const { data: contacts = [], isLoading: loadingContacts, refetch: refetchContacts } =
    trpc.whatsapp.contacts.list.useQuery({ search: search || undefined, groupId: groupFilter !== "all" ? parseInt(groupFilter) : undefined });
  const { data: groups = [], isLoading: loadingGroups, refetch: refetchGroups } =
    trpc.whatsapp.contactGroups.list.useQuery();

  const createContactMutation = trpc.whatsapp.contacts.create.useMutation({
    onSuccess: () => { toast.success("تمت إضافة جهة الاتصال"); refetchContacts(); setShowAddContact(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteContactMutation = trpc.whatsapp.contacts.delete.useMutation({
    onSuccess: () => { toast.success("تم حذف جهة الاتصال"); refetchContacts(); },
    onError: (e) => toast.error(e.message),
  });
  const bulkCreateMutation = trpc.whatsapp.contacts.bulkCreate.useMutation({
    onSuccess: (data) => { toast.success(`تمت إضافة ${data.created} جهة اتصال`); refetchContacts(); setShowBulkImport(false); },
    onError: (e) => toast.error(e.message),
  });
  const createGroupMutation = trpc.whatsapp.contactGroups.create.useMutation({
    onSuccess: () => { toast.success("تم إنشاء المجموعة"); refetchGroups(); setShowAddGroup(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteGroupMutation = trpc.whatsapp.contactGroups.delete.useMutation({
    onSuccess: () => { toast.success("تم حذف المجموعة"); refetchGroups(); },
    onError: (e) => toast.error(e.message),
  });

  // ─── Contact Form ───
  const [contactPhone, setContactPhone] = useState("");
  const [contactFirstName, setContactFirstName] = useState("");
  const [contactLastName, setContactLastName] = useState("");
  const [contactGroupId, setContactGroupId] = useState<string>("");

  // ─── Group Form ───
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupColor, setGroupColor] = useState("var(--admin-text-muted)");

  // ─── Bulk Import ───
  const [bulkText, setBulkText] = useState("");
  const [bulkGroupId, setBulkGroupId] = useState<string>("");

  const handleAddContact = () => {
    if (!contactPhone) { toast.error("رقم الهاتف مطلوب"); return; }
    createContactMutation.mutate({
      phone: contactPhone,
      firstName: contactFirstName || undefined,
      lastName: contactLastName || undefined,
      groupId: contactGroupId ? parseInt(contactGroupId) : undefined,
    });
  };

  const handleAddGroup = () => {
    if (!groupName) { toast.error("اسم المجموعة مطلوب"); return; }
    createGroupMutation.mutate({ name: groupName, description: groupDescription || undefined, color: groupColor });
  };

  const handleBulkImport = () => {
    const lines = bulkText.split("\n").filter(l => l.trim());
    const parsed = lines.map(line => {
      const parts = line.split(",").map(p => p.trim());
      return { phone: parts[0], firstName: parts[1] || undefined, lastName: parts[2] || undefined };
    }).filter(c => c.phone);
    if (parsed.length === 0) { toast.error("لا توجد بيانات صالحة"); return; }
    bulkCreateMutation.mutate({
      contacts: parsed,
      groupId: bulkGroupId ? parseInt(bulkGroupId) : undefined,
    });
  };

  const openAddContact = () => {
    setContactPhone(""); setContactFirstName(""); setContactLastName(""); setContactGroupId("");
    setShowAddContact(true);
  };

  const openAddGroup = () => {
    setGroupName(""); setGroupDescription(""); setGroupColor("var(--admin-text-muted)");
    setShowAddGroup(true);
  };

  const isLoading = loadingContacts || loadingGroups;

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-[var(--admin-surface)] rounded animate-pulse" />
        {[1,2,3,4,5].map(i => (
          <div key={i} className="h-16 bg-[var(--admin-surface)] rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* ═══ Header ═══ */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--admin-text)]">جهات الاتصال</h1>
          <p className="text-sm text-[var(--admin-text-muted)] mt-1">
            إدارة جهات اتصال واتساب والمجموعات
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowBulkImport(true)}
            className="border-[var(--admin-border)] text-[var(--admin-text-muted)]">
            <Upload className="w-4 h-4 ml-1.5" />
            استيراد جماعي
          </Button>
          <Button onClick={openAddContact} size="sm" className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white">
            <UserPlus className="w-4 h-4 ml-1.5" />
            إضافة جهة اتصال
          </Button>
        </div>
      </div>

      {/* ═══ Stats ═══ */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-[var(--admin-primary)]">{contacts.length}</div>
          <div className="text-xs text-[var(--admin-text-muted)]">جهات الاتصال</div>
        </div>
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-emerald-600">{groups.length}</div>
          <div className="text-xs text-[var(--admin-text-muted)]">المجموعات</div>
        </div>
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {contacts.filter((c: any) => c.isOptedIn).length}
          </div>
          <div className="text-xs text-[var(--admin-text-muted)]">موافقين</div>
        </div>
        <div className="admin-card p-3 text-center">
          <div className="text-2xl font-bold text-amber-600">
            {contacts.reduce((acc: number, c: any) => acc + (c.totalMessagesSent || 0), 0)}
          </div>
          <div className="text-xs text-[var(--admin-text-muted)]">رسائل مرسلة</div>
        </div>
      </div>

      {/* ═══ Tabs ═══ */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-[var(--admin-surface)]">
          <TabsTrigger value="contacts" className="data-[state=active]:bg-white">
            <Users className="w-4 h-4 ml-1.5" />
            جهات الاتصال ({contacts.length})
          </TabsTrigger>
          <TabsTrigger value="groups" className="data-[state=active]:bg-white">
            <FolderOpen className="w-4 h-4 ml-1.5" />
            المجموعات ({groups.length})
          </TabsTrigger>
        </TabsList>

        {/* ─── Contacts Tab ─── */}
        <TabsContent value="contacts" className="space-y-4 mt-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-muted)]" />
              <Input
                placeholder="بحث بالاسم أو رقم الهاتف..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-9 bg-[var(--admin-bg)] border-[var(--admin-border)]"
              />
            </div>
            <Select value={groupFilter} onValueChange={setGroupFilter}>
              <SelectTrigger className="w-[200px] bg-[var(--admin-bg)] border-[var(--admin-border)]">
                <SelectValue placeholder="جميع المجموعات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المجموعات</SelectItem>
                {groups.map((g: any) => (
                  <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {contacts.length === 0 ? (
            <Card className="admin-card">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <Users className="w-12 h-12 text-[var(--admin-text-muted)] mb-4" />
                <h3 className="text-lg font-semibold text-[var(--admin-text)] mb-2">لا توجد جهات اتصال</h3>
                <p className="text-sm text-[var(--admin-text-muted)] mb-4">أضف جهات اتصال أو استوردها من ملف</p>
                <div className="flex gap-2">
                  <Button onClick={openAddContact} size="sm" className="bg-[var(--admin-primary)] text-white">
                    <UserPlus className="w-4 h-4 ml-1.5" />
                    إضافة
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setShowBulkImport(true)}>
                    <Upload className="w-4 h-4 ml-1.5" />
                    استيراد
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {contacts.map((contact: any) => (
                <Card key={contact.id} className="admin-card hover:shadow-sm transition-all">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[var(--admin-surface)] flex items-center justify-center shrink-0">
                        <User className="w-5 h-5 text-[var(--admin-text-muted)]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-[var(--admin-text)] truncate">
                            {contact.firstName || ""} {contact.lastName || ""}
                            {!contact.firstName && !contact.lastName && "بدون اسم"}
                          </span>
                          {contact.isBlocked && (
                            <Badge variant="destructive" className="text-[10px]">محظور</Badge>
                          )}
                          {!contact.isOptedIn && (
                            <Badge variant="secondary" className="text-[10px]">غير موافق</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-[var(--admin-text-muted)]">
                          <span className="flex items-center gap-1" dir="ltr">
                            <Phone className="w-3 h-3" />
                            {contact.phone}
                          </span>
                          {contact.totalMessagesSent > 0 && (
                            <span>{contact.totalMessagesSent} رسالة</span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-[var(--admin-text-muted)] hover:text-red-600"
                        onClick={() => {
                          if (confirm("هل تريد حذف جهة الاتصال هذه؟")) {
                            deleteContactMutation.mutate({ id: contact.id });
                          }
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ─── Groups Tab ─── */}
        <TabsContent value="groups" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Button onClick={openAddGroup} size="sm" className="bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)] text-white">
              <Plus className="w-4 h-4 ml-1.5" />
              مجموعة جديدة
            </Button>
          </div>

          {groups.length === 0 ? (
            <Card className="admin-card">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <FolderOpen className="w-12 h-12 text-[var(--admin-text-muted)] mb-4" />
                <h3 className="text-lg font-semibold text-[var(--admin-text)] mb-2">لا توجد مجموعات</h3>
                <p className="text-sm text-[var(--admin-text-muted)] mb-4">أنشئ مجموعات لتنظيم جهات الاتصال</p>
                <Button onClick={openAddGroup} size="sm" className="bg-[var(--admin-primary)] text-white">
                  <Plus className="w-4 h-4 ml-1.5" />
                  مجموعة جديدة
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.map((group: any) => (
                <Card key={group.id} className="admin-card hover:shadow-md transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{ backgroundColor: group.color || 'var(--admin-text-muted)' }}
                        />
                        <h3 className="font-semibold text-sm text-[var(--admin-text)]">{group.name}</h3>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-[var(--admin-text-muted)] hover:text-red-600"
                        onClick={() => {
                          if (confirm("هل تريد حذف هذه المجموعة؟")) {
                            deleteGroupMutation.mutate({ id: group.id });
                          }
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    {group.description && (
                      <p className="text-xs text-[var(--admin-text-muted)] mb-2 line-clamp-2">{group.description}</p>
                    )}
                    <div className="flex items-center gap-1 text-xs text-[var(--admin-text-muted)]">
                      <Users className="w-3 h-3" />
                      {group.contactCount || 0} جهة اتصال
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ═══ Add Contact Dialog ═══ */}
      <Dialog open={showAddContact} onOpenChange={setShowAddContact}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة جهة اتصال</DialogTitle>
            <DialogDescription>أضف جهة اتصال واتساب جديدة</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>رقم الهاتف *</Label>
              <Input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+966500000000" className="mt-1" dir="ltr" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>الاسم الأول</Label>
                <Input value={contactFirstName} onChange={(e) => setContactFirstName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>الاسم الأخير</Label>
                <Input value={contactLastName} onChange={(e) => setContactLastName(e.target.value)} className="mt-1" />
              </div>
            </div>
            <div>
              <Label>المجموعة</Label>
              <Select value={contactGroupId} onValueChange={setContactGroupId}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="بدون مجموعة" /></SelectTrigger>
                <SelectContent>
                  {groups.map((g: any) => (
                    <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowAddContact(false)}>إلغاء</Button>
            <Button onClick={handleAddContact} className="bg-[var(--admin-primary)] text-white" disabled={createContactMutation.isPending}>
              {createContactMutation.isPending ? "جاري الإضافة..." : "إضافة"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══ Add Group Dialog ═══ */}
      <Dialog open={showAddGroup} onOpenChange={setShowAddGroup}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إنشاء مجموعة</DialogTitle>
            <DialogDescription>أنشئ مجموعة لتنظيم جهات الاتصال</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>اسم المجموعة *</Label>
              <Input value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="مثال: عملاء VIP" className="mt-1" />
            </div>
            <div>
              <Label>الوصف</Label>
              <Input value={groupDescription} onChange={(e) => setGroupDescription(e.target.value)} placeholder="وصف اختياري" className="mt-1" />
            </div>
            <div>
              <Label>اللون</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={groupColor} onChange={(e) => setGroupColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                <Input value={groupColor} onChange={(e) => setGroupColor(e.target.value)} className="flex-1 font-mono text-xs" dir="ltr" />
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowAddGroup(false)}>إلغاء</Button>
            <Button onClick={handleAddGroup} className="bg-[var(--admin-primary)] text-white" disabled={createGroupMutation.isPending}>
              {createGroupMutation.isPending ? "جاري الإنشاء..." : "إنشاء"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══ Bulk Import Dialog ═══ */}
      <Dialog open={showBulkImport} onOpenChange={setShowBulkImport}>
        <DialogContent className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle>استيراد جماعي</DialogTitle>
            <DialogDescription>أدخل جهات الاتصال (سطر لكل جهة: رقم الهاتف, الاسم الأول, الاسم الأخير)</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>البيانات</Label>
              <textarea
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={"+966500000001, أحمد, محمد\n+966500000002, سارة, علي\n+966500000003"}
                className="w-full mt-1 min-h-[150px] p-3 rounded-md border border-[var(--admin-border)] bg-[var(--admin-bg)] text-sm font-mono"
                dir="ltr"
              />
            </div>
            <div>
              <Label>إضافة للمجموعة</Label>
              <Select value={bulkGroupId} onValueChange={setBulkGroupId}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="بدون مجموعة" /></SelectTrigger>
                <SelectContent>
                  {groups.map((g: any) => (
                    <SelectItem key={g.id} value={g.id.toString()}>{g.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowBulkImport(false)}>إلغاء</Button>
            <Button onClick={handleBulkImport} className="bg-[var(--admin-primary)] text-white" disabled={bulkCreateMutation.isPending}>
              {bulkCreateMutation.isPending ? "جاري الاستيراد..." : "استيراد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
