import { useState } from "react";
import { ArrowLeft, Users, Plus, Search, Download, Mail, Phone, CheckCircle, XCircle, Clock, Trash2, UserPlus } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { trpc } from "@/lib/trpc";

export default function EventGuests() {
  const [, setLocation] = useLocation();
  const { eventId } = useParams<{ eventId: string }>();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newGuest, setNewGuest] = useState({
    name: "",
    phone: "",
    email: "",
    relationship: "عائلة",
    side: "both" as const,
    plusOnes: 0,
  });

  const numericEventId = parseInt(eventId || "0");

  const { data: guests = [], isLoading, refetch } = trpc.events.getEventGuests.useQuery(
    { eventId: numericEventId },
    { enabled: numericEventId > 0 }
  );

  const addGuestMutation = trpc.events.addGuest.useMutation({
    onSuccess: () => {
      refetch();
      setDialogOpen(false);
      setNewGuest({ name: "", phone: "", email: "", relationship: "عائلة", side: "both", plusOnes: 0 });
      toast({ title: "تم الإضافة", description: "تمت إضافة المدعو بنجاح" });
    },
    onError: () => {
      toast({ title: "خطأ", description: "فشل في إضافة المدعو", variant: "destructive" });
    },
  });

  const updateStatusMutation = trpc.events.updateGuestStatus.useMutation({
    onSuccess: () => {
      refetch();
      toast({ title: "تم التحديث", description: "تم تحديث حالة المدعو" });
    },
  });

  const deleteGuestMutation = trpc.events.deleteGuest.useMutation({
    onSuccess: () => {
      refetch();
      toast({ title: "تم الحذف", description: "تم حذف المدعو من القائمة" });
    },
  });

  const filteredGuests = guests.filter((guest: any) =>
    guest.name?.includes(searchQuery) ||
    guest.phone?.includes(searchQuery) ||
    guest.email?.includes(searchQuery)
  );

  const stats = {
    total: guests.length,
    confirmed: guests.filter((g: any) => g.status === "confirmed").length,
    pending: guests.filter((g: any) => g.status === "pending" || g.status === "invited").length,
    declined: guests.filter((g: any) => g.status === "declined").length,
  };

  const handleAddGuest = () => {
    if (!newGuest.name) {
      toast({ title: "خطأ", description: "الرجاء إدخال اسم المدعو", variant: "destructive" });
      return;
    }
    addGuestMutation.mutate({
      eventId: numericEventId,
      name: newGuest.name,
      phone: newGuest.phone || undefined,
      email: newGuest.email || undefined,
      relationship: newGuest.relationship,
      side: newGuest.side,
      plusOnes: newGuest.plusOnes,
    });
  };

  const getRsvpBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100"><CheckCircle className="w-3 h-3 ml-1" />مؤكد</Badge>;
      case "declined":
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><XCircle className="w-3 h-3 ml-1" />معتذر</Badge>;
      case "invited":
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100"><Mail className="w-3 h-3 ml-1" />تم الدعوة</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100"><Clock className="w-3 h-3 ml-1" />قيد الانتظار</Badge>;
    }
  };

  const getSideBadge = (side: string) => {
    switch (side) {
      case "groom": return <Badge variant="outline" className="text-blue-600 border-blue-200">العريس</Badge>;
      case "bride": return <Badge variant="outline" className="text-pink-600 border-pink-200">العروس</Badge>;
      case "both": return <Badge variant="outline" className="text-[var(--nasaq-primary)] border-purple-200">مشترك</Badge>;
      default: return <Badge variant="outline">أخرى</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--mahfal-primary)]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <Button
          variant="ghost"
          onClick={() => setLocation(`/mahfal/events/${eventId}`)}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبة
        </Button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">المدعوين</h1>
              <p className="text-gray-600">إدارة قائمة المدعوين والتأكيدات</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => toast({ title: "قريباً", description: "ميزة التصدير قادمة قريباً" })}>
              <Download className="w-4 h-4" />
              تصدير
            </Button>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-[var(--mahfal-primary)]">
                  <Plus className="w-4 h-4" />
                  إضافة مدعو
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>إضافة مدعو جديد</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">الاسم *</Label>
                    <Input id="name" value={newGuest.name} onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })} placeholder="محمد أحمد" />
                  </div>
                  <div>
                    <Label htmlFor="phone">رقم الجوال</Label>
                    <Input id="phone" value={newGuest.phone} onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })} placeholder="0501234567" />
                  </div>
                  <div>
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input id="email" type="email" value={newGuest.email} onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })} placeholder="example@email.com" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="relationship">العلاقة</Label>
                      <select id="relationship" value={newGuest.relationship} onChange={(e) => setNewGuest({ ...newGuest, relationship: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                        <option value="عائلة">عائلة</option>
                        <option value="أصدقاء">أصدقاء</option>
                        <option value="عمل">عمل</option>
                        <option value="VIP">VIP</option>
                        <option value="أخرى">أخرى</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="side">الجهة</Label>
                      <select id="side" value={newGuest.side} onChange={(e) => setNewGuest({ ...newGuest, side: e.target.value as any })} className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                        <option value="groom">العريس</option>
                        <option value="bride">العروس</option>
                        <option value="both">مشترك</option>
                        <option value="other">أخرى</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="plusOnes">عدد المرافقين</Label>
                    <Input id="plusOnes" type="number" min={0} value={newGuest.plusOnes} onChange={(e) => setNewGuest({ ...newGuest, plusOnes: parseInt(e.target.value) || 0 })} />
                  </div>
                  <Button onClick={handleAddGuest} className="w-full bg-[var(--mahfal-primary)]" disabled={addGuestMutation.isPending}>
                    {addGuestMutation.isPending ? "جاري الإضافة..." : "إضافة"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-[var(--mahfal-primary)]">{stats.total}</div>
              <div className="text-sm text-gray-600 mt-1">إجمالي المدعوين</div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{stats.confirmed}</div>
              <div className="text-sm text-gray-600 mt-1">مؤكد</div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-600 mt-1">قيد الانتظار</div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{stats.declined}</div>
              <div className="text-sm text-gray-600 mt-1">معتذر</div>
            </div>
          </Card>
        </div>
      </div>

      {/* Search */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ابحث عن مدعو..." className="pr-10" />
        </div>
      </div>

      {/* Guests List */}
      <div className="max-w-7xl mx-auto">
        {filteredGuests.length === 0 ? (
          <Card className="p-12 text-center">
            <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">لا يوجد مدعوين بعد</h3>
            <p className="text-gray-500 mb-4">ابدأ بإضافة المدعوين لمناسبتك</p>
            <Button onClick={() => setDialogOpen(true)} className="bg-[var(--mahfal-primary)]">
              <Plus className="w-4 h-4 ml-2" />
              إضافة أول مدعو
            </Button>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الاسم</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">العلاقة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الجهة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التواصل</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الطاولة</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">مرافقين</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredGuests.map((guest: any) => (
                    <tr key={guest.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{guest.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="outline">{guest.relationship || "غير محدد"}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getSideBadge(guest.side || "other")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2">
                          {guest.phone && (
                            <a href={`tel:${guest.phone}`} className="text-[var(--mahfal-primary)] hover:opacity-80">
                              <Phone className="w-4 h-4" />
                            </a>
                          )}
                          {guest.email && (
                            <a href={`mailto:${guest.email}`} className="text-[var(--mahfal-primary)] hover:opacity-80">
                              <Mail className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={guest.status}
                          onChange={(e) => updateStatusMutation.mutate({ guestId: guest.id, status: e.target.value as any })}
                          className="text-xs border rounded px-2 py-1"
                        >
                          <option value="pending">قيد الانتظار</option>
                          <option value="invited">تم الدعوة</option>
                          <option value="confirmed">مؤكد</option>
                          <option value="declined">معتذر</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                        {guest.tableNumber ? `طاولة ${guest.tableNumber}` : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {guest.plusOnes > 0 ? (
                          <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">+{guest.plusOnes}</Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (confirm("هل تريد حذف هذا المدعو؟")) {
                              deleteGuestMutation.mutate({ guestId: guest.id });
                            }
                          }}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
