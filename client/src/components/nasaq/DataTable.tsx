import { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Column<T> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
  width?: string;
  sortable?: boolean;
}

export interface Action<T> {
  label: string;
  onClick: (item: T) => void;
  variant?: "default" | "destructive";
  icon?: ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  actions?: Action<T>[];
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  actions,
  onRowClick,
  emptyMessage = "لا توجد بيانات",
}: DataTableProps<T>) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'var(--nasaq-surface)',
        border: '1px solid var(--nasaq-border-light)',
        boxShadow: 'var(--nasaq-shadow-card)',
      }}
    >
      <Table>
        <TableHeader>
          <TableRow
            className="hover:bg-transparent"
            style={{ borderBottom: '1px solid var(--nasaq-border)' }}
          >
            {columns.map((column) => (
              <TableHead
                key={column.key}
                className="h-11 px-5 text-right text-[12px] font-semibold uppercase tracking-wider"
                style={{
                  width: column.width,
                  color: 'var(--nasaq-muted-text)',
                  background: 'var(--nasaq-bg-light)',
                  fontFamily: 'var(--nasaq-font-family-base)',
                }}
              >
                {column.label}
              </TableHead>
            ))}
            {actions && actions.length > 0 && (
              <TableHead
                className="h-11 px-5 w-12"
                style={{ background: 'var(--nasaq-bg-light)' }}
              />
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length + (actions ? 1 : 0)}
                className="h-32 text-center text-[13px]"
                style={{ color: 'var(--nasaq-muted-text)' }}
              >
                <div className="flex flex-col items-center gap-2">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ background: 'var(--nasaq-primary-50)' }}
                  >
                    <svg className="w-6 h-6" style={{ color: 'var(--nasaq-primary-light)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <span>{emptyMessage}</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            data.map((item, index) => (
              <TableRow
                key={index}
                className={`h-12 transition-colors duration-150 ${onRowClick ? "cursor-pointer" : ""}`}
                style={{
                  borderBottom: '1px solid var(--nasaq-border-light)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'var(--nasaq-primary-50)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                }}
                onClick={() => onRowClick?.(item)}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className="px-5 py-2.5 text-[13px]"
                    style={{ color: 'var(--nasaq-text)' }}
                  >
                    {column.render ? column.render(item) : item[column.key]}
                  </TableCell>
                ))}
                {actions && actions.length > 0 && (
                  <TableCell className="px-5 py-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg"
                          style={{ color: 'var(--nasaq-muted-text)' }}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="rounded-xl min-w-[160px]"
                        style={{
                          background: 'var(--nasaq-surface)',
                          border: '1px solid var(--nasaq-border)',
                          boxShadow: 'var(--nasaq-shadow-lg)',
                        }}
                      >
                        {actions.map((action, actionIndex) => (
                          <DropdownMenuItem
                            key={actionIndex}
                            onClick={(e) => {
                              e.stopPropagation();
                              action.onClick(item);
                            }}
                            className="text-[13px] rounded-lg mx-1"
                            style={{
                              color: action.variant === "destructive" ? 'var(--nasaq-danger)' : 'var(--nasaq-text-secondary)',
                            }}
                          >
                            {action.icon && <span className="ml-2">{action.icon}</span>}
                            {action.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
