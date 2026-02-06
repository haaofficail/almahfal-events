import { useState } from "react";
import { ArrowLeft, Users, Plus, Search, Download, Mail, Phone, CheckCircle, XCircle, Clock } from "lucide-react";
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

// Dummy data
const dummyGuests = [
  { id: 1, name: "محمد أحمد", phone: "0501234567", email: "mohamed@example.com", category: "عائلة", rsvpStatus: "confirmed", plusOne: true, tableNumber: 1 },
  { id: 2, name: "فاطمة علي", phone: "0509876543", email: "fatima@example.com", category: "أصدقاء", rsvpStatus: "pending", plusOne: false, tableNumber: 2 },
  { id: 3, name: "عبدالله سعيد", phone: "0551234567", email: "abdullah@example.com", category: "عمل", rsvpStatus: "confirmed", plusOne: true, tableNumber: 1 },
  { id: 4, name: "نورة خالد", phone: "0559876543", email: "noura@example.com", category: "عائلة", rsvpStatus: "declined", plusOne: false, tableNumber: null },
  { id: 5, name: "سارة محمد", phone: "0561234567", email: "sara@example.com", category: "أصدقاء", rsvpStatus: "confirmed", plusOne: false, tableNumber: 3 },
];

export default function EventGuests() {
  const [, setLocation] = useLocation();
  const { eventId } = useParams<{ eventId: string }>();
  const { toast } = useToast();
  const [guests, setGuests] = useState(dummyGuests);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newGuest, setNewGuest] = useState({
    name: "",
    phone: "",
    email: "",
    category: "عائلة",
  });

  const filteredGuests = guests.filter(guest =>
    guest.name.includes(searchQuery) ||
    guest.phone.includes(searchQuery) ||
    guest.email.includes(searchQuery)
  );

  const stats = {
    total: guests.length,
    confirmed: guests.filter(g => g.rsvpStatus === "confirmed").length,
    pending: guests.filter(g => g.rsvpStatus === "pending").length,
    declined: guests.filter(g => g.rsvpStatus === "declined").length,
  };

  const handleAddGuest = () => {
    if (!newGuest.name) {
      toast({
        title: "خطأ",
        description: "الرجاء إدخال اسم المدعو",
        variant: "destructive",
      });
      return;
    }

    const guest = {
      id: guests.length + 1,
      ...newGuest,
      rsvpStatus: "pending" as const,
      plusOne: false,
      tableNumber: null,
    };

    setGuests([...guests, guest]);
    setNewGuest({ name: "", phone: "", email: "", category: "عائلة" });
    setDialogOpen(false);
    
    toast({
      title: "تم الإضافة",
      description: `تمت إضافة ${newGuest.name} إلى قائمة المدعوين`,
    });
  };

  const getRsvpBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100"><CheckCircle className="w-3 h-3 ml-1" />مؤكد</Badge>;
      case "declined":
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><XCircle className="w-3 h-3 ml-1" />معتذر</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100"><Clock className="w-3 h-3 ml-1" />قيد الانتظار</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 md:p-8" dir="rtl">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/mahfal/events")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 ml-2" />
          العودة للمناسبات
        </Button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--mahfal-primary)] to-[var(--mahfal-gold)] flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                المدعوين
              </h1>
              <p className="text-gray-600">إدارة قائمة المدعوين والتأكيدات</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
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
                    <Input
                      id="name"
                      value={newGuest.name}
                      onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
                      placeholder="محمد أحمد"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">رقم الجوال</Label>
                    <Input
                      id="phone"
                      value={newGuest.phone}
                      onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })}
                      placeholder="0501234567"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newGuest.email}
                      onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })}
                      placeholder="example@email.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">الفئة</Label>
                    <select
                      id="category"
                      value={newGuest.category}
                      onChange={(e) => setNewGuest({ ...newGuest, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="عائلة">عائلة</option>
                      <option value="أصدقاء">أصدقاء</option>
                      <option value="عمل">عمل</option>
                      <option value="أخرى">أخرى</option>
                    </select>
                  </div>
                  <Button onClick={handleAddGuest} className="w-full bg-[var(--mahfal-primary)]">
                    إضافة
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
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن مدعو..."
            className="pr-10"
          />
        </div>
      </div>

      {/* Guests List */}
      <div className="max-w-7xl mx-auto">
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الاسم</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الفئة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التواصل</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الطاولة</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">+1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredGuests.map((guest) => (
                  <tr key={guest.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{guest.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant="outline">{guest.category}</Badge>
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
                      {getRsvpBadge(guest.rsvpStatus)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {guest.tableNumber ? `طاولة ${guest.tableNumber}` : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {guest.plusOne ? (
                        <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">نعم</Badge>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
