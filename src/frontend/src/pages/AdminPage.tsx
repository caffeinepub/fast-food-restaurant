import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  Database,
  Flame,
  Loader2,
  LogIn,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { MenuItem } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddMenuItem,
  useDeleteMenuItem,
  useGetMenuItems,
  useIsAdmin,
  useSeedData,
  useUpdateMenuItem,
} from "../hooks/useQueries";

// ── Types ──
interface MenuItemFormData {
  name: string;
  description: string;
  price: string;
  category: string;
  available: boolean;
}

const EMPTY_FORM: MenuItemFormData = {
  name: "",
  description: "",
  price: "",
  category: "burgers",
  available: true,
};

const CATEGORY_OPTIONS = [
  { value: "burgers", label: "Burgers" },
  { value: "sides", label: "Sides" },
  { value: "drinks", label: "Drinks" },
  { value: "desserts", label: "Desserts" },
];

function formatPrice(cents: bigint): string {
  return `$${(Number(cents) / 100).toFixed(2)}`;
}

// ── Add/Edit Dialog ──
function MenuItemDialog({
  mode,
  item,
  open,
  onOpenChange,
}: {
  mode: "add" | "edit";
  item?: MenuItem;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [form, setForm] = useState<MenuItemFormData>(
    item
      ? {
          name: item.name,
          description: item.description,
          price: (Number(item.price) / 100).toFixed(2),
          category: item.category,
          available: item.available,
        }
      : EMPTY_FORM,
  );

  const addMutation = useAddMenuItem();
  const updateMutation = useUpdateMenuItem();
  const isPending = addMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceCents = BigInt(Math.round(Number.parseFloat(form.price) * 100));

    try {
      if (mode === "add") {
        await addMutation.mutateAsync({
          name: form.name,
          description: form.description,
          price: priceCents,
          category: form.category,
          available: form.available,
        });
        toast.success("Menu item added successfully!");
      } else if (item) {
        await updateMutation.mutateAsync({
          id: item.id,
          name: form.name,
          description: form.description,
          price: priceCents,
          category: form.category,
          available: form.available,
        });
        toast.success("Menu item updated successfully!");
      }
      onOpenChange(false);
      if (mode === "add") setForm(EMPTY_FORM);
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const isAddMode = mode === "add";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="bg-card border-border max-w-md"
        data-ocid={isAddMode ? "admin.dialog" : "admin.edit_dialog"}
      >
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-foreground">
            {isAddMode ? "Add Menu Item" : "Edit Menu Item"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {isAddMode
              ? "Add a new item to your menu."
              : "Update this menu item's details."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="item-name"
              className="text-foreground text-sm font-medium"
            >
              Name
            </Label>
            <Input
              id="item-name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Classic Cheeseburger"
              required
              className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:ring-fire-orange/50"
              data-ocid="admin.name_input"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="item-description"
              className="text-foreground text-sm font-medium"
            >
              Description
            </Label>
            <Textarea
              id="item-description"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Two flame-grilled beef patties, cheddar cheese..."
              required
              rows={3}
              className="bg-background border-border text-foreground placeholder:text-muted-foreground resize-none focus:ring-fire-orange/50"
              data-ocid="admin.description_textarea"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="item-price"
              className="text-foreground text-sm font-medium"
            >
              Price ($)
            </Label>
            <Input
              id="item-price"
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) =>
                setForm((p) => ({ ...p, price: e.target.value }))
              }
              placeholder="8.99"
              required
              className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:ring-fire-orange/50"
              data-ocid="admin.price_input"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="item-category"
              className="text-foreground text-sm font-medium"
            >
              Category
            </Label>
            <Select
              value={form.category}
              onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}
            >
              <SelectTrigger
                id="item-category"
                className="bg-background border-border text-foreground"
                data-ocid="admin.category_select"
              >
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              id="item-available"
              checked={form.available}
              onCheckedChange={(checked) =>
                setForm((p) => ({ ...p, available: !!checked }))
              }
              className="border-border data-[state=checked]:bg-fire-orange data-[state=checked]:border-fire-orange"
              data-ocid="admin.available_checkbox"
            />
            <Label
              htmlFor="item-available"
              className="text-foreground text-sm cursor-pointer"
            >
              Available on menu
            </Label>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-border text-foreground hover:bg-muted"
              data-ocid={
                isAddMode ? "admin.cancel_button" : "admin.edit_cancel_button"
              }
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-fire-orange hover:bg-fire-orange/90 text-primary-foreground font-semibold"
              data-ocid={
                isAddMode ? "admin.submit_button" : "admin.edit_submit_button"
              }
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : isAddMode ? (
                "Add Item"
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Menu Items Table ──
function MenuTable() {
  const { data: items, isLoading, error } = useGetMenuItems();
  const deleteMutation = useDeleteMenuItem();
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const seedMutation = useSeedData();

  const handleDelete = async (id: bigint, _index: number) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Item deleted.");
    } catch {
      toast.error("Failed to delete item.");
    }
  };

  const handleSeed = async () => {
    try {
      await seedMutation.mutateAsync();
      toast.success("Sample menu data loaded!");
    } catch {
      toast.error("Failed to seed data.");
    }
  };

  if (isLoading) {
    return (
      <div data-ocid="admin.loading_state" className="space-y-3 mt-6">
        {(["a", "b", "c", "d", "e"] as const).map((id) => (
          <Skeleton
            key={`admin-skel-${id}`}
            className="h-12 w-full bg-muted rounded-lg"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        variant="destructive"
        data-ocid="admin.error_state"
        className="mt-6"
      >
        <AlertDescription>
          Failed to load menu items. Please refresh and try again.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Actions bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() => setAddOpen(true)}
          className="bg-fire-orange hover:bg-fire-orange/90 text-primary-foreground font-semibold shadow-fire-sm"
          data-ocid="admin.add_item_button"
        >
          <Plus className="mr-2 w-4 h-4" />
          Add Item
        </Button>

        <Button
          variant="outline"
          onClick={handleSeed}
          disabled={seedMutation.isPending}
          className="border-border text-foreground hover:bg-muted"
          data-ocid="admin.seed_data_button"
        >
          {seedMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Database className="mr-2 h-4 w-4" />
          )}
          Seed Sample Data
        </Button>
      </div>

      {/* Add Dialog */}
      <MenuItemDialog mode="add" open={addOpen} onOpenChange={setAddOpen} />

      {/* Edit Dialog */}
      {editItem && (
        <MenuItemDialog
          mode="edit"
          item={editItem}
          open={!!editItem}
          onOpenChange={(open) => !open && setEditItem(null)}
        />
      )}

      {/* Table */}
      {!items || items.length === 0 ? (
        <div
          data-ocid="admin.empty_state"
          className="flex flex-col items-center justify-center py-16 text-center bg-card rounded-xl border border-border"
        >
          <Database className="w-10 h-10 text-muted-foreground mb-3" />
          <h3 className="font-display font-semibold text-foreground mb-2">
            No menu items yet
          </h3>
          <p className="text-muted-foreground text-sm mb-4">
            Add your first item or load sample data to get started.
          </p>
          <Button
            onClick={handleSeed}
            variant="outline"
            className="border-fire-orange/30 text-fire-orange hover:bg-fire-orange/10"
          >
            <Database className="mr-2 h-4 w-4" />
            Load Sample Data
          </Button>
        </div>
      ) : (
        <div
          className="rounded-xl border border-border overflow-hidden"
          data-ocid="admin.table"
        >
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent bg-muted/30">
                <TableHead className="text-muted-foreground font-semibold">
                  Name
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold">
                  Category
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold">
                  Price
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold">
                  Available
                </TableHead>
                <TableHead className="text-muted-foreground font-semibold text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow
                  key={String(item.id)}
                  data-ocid={`admin.item.${index + 1}`}
                  className="border-border hover:bg-muted/20 transition-colors"
                >
                  <TableCell className="font-medium text-foreground">
                    {item.name}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="text-xs capitalize border-border text-muted-foreground"
                    >
                      {item.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-fire-orange font-semibold font-display">
                    {formatPrice(item.price)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        item.available
                          ? "text-emerald-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.available
                            ? "bg-emerald-400"
                            : "bg-muted-foreground"
                        }`}
                      />
                      {item.available ? "Yes" : "No"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditItem(item)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
                        data-ocid="admin.edit_button"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(item.id, index)}
                        disabled={deleteMutation.isPending}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        data-ocid={`admin.delete_button.${index + 1}`}
                      >
                        {deleteMutation.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ── Main Admin Page ──
export default function AdminPage() {
  const { identity, login, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();

  const currentYear = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
              data-ocid="admin.nav.home.link"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Site
            </Link>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-fire-orange" />
              <span className="font-display font-bold text-foreground">
                Burger<span className="text-fire-orange">Blaze</span>
                <span className="text-muted-foreground font-normal text-sm ml-2">
                  Admin
                </span>
              </span>
            </div>
          </div>

          {isLoggedIn && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground hidden sm:block truncate max-w-xs">
                {identity.getPrincipal().toString().slice(0, 10)}...
              </span>
              {isAdmin && (
                <Badge className="bg-fire-orange/20 text-fire-orange border-fire-orange/30 text-xs">
                  Admin
                </Badge>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 container mx-auto px-4 py-10">
        {/* Not logged in */}
        {!isLoggedIn && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center min-h-[60vh] text-center"
          >
            <div className="w-16 h-16 rounded-full bg-fire-orange/10 flex items-center justify-center mb-6">
              <LogIn className="w-8 h-8 text-fire-orange" />
            </div>
            <h1 className="font-display font-black text-3xl text-foreground mb-3">
              Admin Access
            </h1>
            <p className="text-muted-foreground mb-8 max-w-sm">
              Sign in with your Internet Identity to access the Burger Blaze
              admin panel.
            </p>
            <Button
              size="lg"
              onClick={login}
              disabled={isLoggingIn || isInitializing}
              className="bg-fire-orange hover:bg-fire-orange/90 text-primary-foreground font-semibold px-8 shadow-fire"
              data-ocid="admin.login_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </>
              )}
            </Button>
          </motion.div>
        )}

        {/* Logged in but checking admin status */}
        {isLoggedIn && adminLoading && (
          <div
            className="flex flex-col items-center justify-center min-h-[60vh] gap-4"
            data-ocid="admin.loading_state"
          >
            <Loader2 className="w-8 h-8 text-fire-orange animate-spin" />
            <p className="text-muted-foreground text-sm">Verifying access...</p>
          </div>
        )}

        {/* Logged in but NOT admin */}
        {isLoggedIn && !adminLoading && !isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center min-h-[60vh] text-center"
          >
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-6">
              <ShieldAlert className="w-8 h-8 text-destructive" />
            </div>
            <h1 className="font-display font-black text-3xl text-foreground mb-3">
              Access Denied
            </h1>
            <p className="text-muted-foreground max-w-sm">
              Your account doesn't have admin privileges. Contact the restaurant
              owner for access.
            </p>
          </motion.div>
        )}

        {/* Logged in AND admin */}
        {isLoggedIn && !adminLoading && isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-8">
              <h1 className="font-display font-black text-3xl md:text-4xl text-foreground mb-2">
                Menu <span className="text-fire-gradient">Manager</span>
              </h1>
              <p className="text-muted-foreground">
                Add, edit, and manage your restaurant's menu items.
              </p>
            </div>

            <MenuTable />
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-5">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} BurgerBlaze. Built with{" "}
            <span className="text-fire-orange">♥</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fire-orange hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
