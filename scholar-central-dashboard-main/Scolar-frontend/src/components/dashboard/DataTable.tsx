
import React from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from "@/components/ui/table";

export type DataTableProps = {
  title?: string;
  data: Record<string, any>[];
  columns: {
    key: string;
    header: string;
  }[];
  className?: string;
  renderCell?: (row: Record<string, any>, column: { key: string; header: string }) => React.ReactNode;
};

const DataTable: React.FC<DataTableProps> = ({ 
  title, 
  data,
  columns,
  className = "",
  renderCell 
}) => {
  return (
    <div className={`${className}`}>
      {title && <h3 className="stat-label mb-3">{title}</h3>}
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column, index) => (
                <TableHead key={index}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, rowIndex) => (
              <TableRow key={rowIndex}>
                {columns.map((column, colIndex) => (
                  <TableCell key={colIndex}>
                    {renderCell ? renderCell(row, column) : row[column.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default DataTable;
