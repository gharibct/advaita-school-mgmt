"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { useAuditRecords } from "@/features/reports/hooks";
import { formatDateTime } from "@/lib/format";
import type { UserRole } from "@/types";

const ALL = "ALL";
const ENTITY_TYPES = ["School", "Batch", "Course", "Class", "Student", "Guru", "Question"];

export default function AdminAuditPage() {
  const [entityType, setEntityType] = useState<string>(ALL);
  const [actorRole, setActorRole] = useState<string>(ALL);
  const { data, isLoading, isError, refetch } = useAuditRecords({
    entityType: entityType === ALL ? undefined : entityType,
    actorRole: actorRole === ALL ? undefined : (actorRole as UserRole),
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Audit Activity</h2>
        <p className="text-sm text-muted-foreground">A record of administrative actions across the organization.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select value={entityType} onValueChange={(v) => setEntityType(v ?? ALL)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Entities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Entities</SelectItem>
            {ENTITY_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={actorRole} onValueChange={(v) => setActorRole(v ?? ALL)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Roles</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="GURU">Guru</SelectItem>
            <SelectItem value="STUDENT">Student</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No activity found" description="Try adjusting your filters." />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="whitespace-nowrap">{formatDateTime(record.timestamp)}</TableCell>
                  <TableCell>
                    {record.actorName} ({record.actorRole})
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{record.action}</TableCell>
                  <TableCell>{record.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
