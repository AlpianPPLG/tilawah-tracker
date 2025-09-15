"use client";

import React, { useEffect } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Habit } from "@/lib/types";

export type HabitFormValues = {
  id?: string;
  name: string;
  description?: string;
  type: Habit["type"];
};

interface HabitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: HabitFormValues) => Promise<void> | void;
  defaultValues?: HabitFormValues | null;
}

export function HabitFormDialog({ open, onOpenChange, onSubmit, defaultValues }: HabitFormDialogProps) {
  const [values, setValues] = React.useState<HabitFormValues>({
    name: "",
    description: "",
    type: "GENERAL",
  });

  useEffect(() => {
    if (defaultValues) setValues(defaultValues);
    else setValues({ name: "", description: "", type: "GENERAL" });
  }, [defaultValues, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(values);
  };

  const templates: { label: string; name: string; type: Habit["type"]; description?: string }[] = [
    { label: "Baca Al-Quran", name: "Baca Al-Quran", type: "QURAN" },
    { label: "Dzikir Pagi", name: "Dzikir Pagi", type: "DZIKIR" },
    { label: "Dzikir Petang", name: "Dzikir Petang", type: "DZIKIR" },
    { label: "Shalat Dhuha", name: "Shalat Dhuha", type: "DUHA" },
    { label: "Tahajjud", name: "Tahajjud", type: "TAHAJJUD" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{values.id ? "Edit Habit" : "Add Habit"}</DialogTitle>
          </DialogHeader>

          <div className="flex justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="sm">Choose Template</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {templates.map((t) => (
                  <DropdownMenuItem key={t.label} onClick={() => setValues((v) => ({ ...v, name: t.name, type: t.type, description: t.description ?? v.description }))}>
                    {t.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={values.name}
              onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
              required
              placeholder="e.g. Baca Al-Quran"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
              value={values.type}
              onValueChange={(val: Habit["type"]) => setValues((v) => ({ ...v, type: val }))}
            >
              <SelectTrigger id="type">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="QURAN">QURAN</SelectItem>
                <SelectItem value="GENERAL">GENERAL</SelectItem>
                <SelectItem value="DZIKIR">DZIKIR</SelectItem>
                <SelectItem value="DUHA">DUHA</SelectItem>
                <SelectItem value="TAHAJJUD">TAHAJJUD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={values.description}
              onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
              placeholder="Optional description"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{values.id ? "Save Changes" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
