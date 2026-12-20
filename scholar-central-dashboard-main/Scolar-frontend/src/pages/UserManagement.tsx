
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../components/ui/Navbar';
import DashboardSidebar from '../components/ui/DashboardSidebar';
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Users, User, Shield } from 'lucide-react';

const usersData = [
  { id: "USR001", name: "John Doe", email: "john.doe@campus360.edu", role: "Administrator", status: "Active", lastLogin: "Today, 09:45 AM" },
  { id: "USR002", name: "Sarah Williams", email: "sarah.williams@campus360.edu", role: "Teacher", status: "Active", lastLogin: "Today, 08:30 AM" },
  { id: "USR003", name: "Robert Johnson", email: "robert.johnson@campus360.edu", role: "Parent", status: "Active", lastLogin: "Yesterday, 07:15 PM" },
  { id: "USR004", name: "Lisa Kumar", email: "lisa.kumar@campus360.edu", role: "Teacher", status: "Active", lastLogin: "Today, 10:20 AM" },
  { id: "USR005", name: "Michael Brown", email: "michael.brown@campus360.edu", role: "Parent", status: "Inactive", lastLogin: "June 10, 2025" },
  { id: "USR006", name: "Emily Thompson", email: "emily.thompson@campus360.edu", role: "Teacher", status: "Active", lastLogin: "Today, 08:55 AM" },
];

const rolesData = [
  { id: "R001", name: "Administrator", users: 1, permissions: 42, description: "Full system access" },
  { id: "R002", name: "Teacher", users: 15, permissions: 28, description: "Access to academic functions" },
  { id: "R003", name: "Parent", users: 250, permissions: 12, description: "Limited access to student information" },
  { id: "R004", name: "Student", users: 350, permissions: 8, description: "Basic access to personal information" },
  { id: "R005", name: "Staff", users: 12, permissions: 18, description: "Administrative function access" },
];

const permissionsData = [
  { category: "Dashboard", permissions: ["View Dashboard", "Access Analytics"] },
  { category: "Students", permissions: ["View Students", "Add Students", "Edit Students", "Delete Students"] },
  { category: "Teachers", permissions: ["View Teachers", "Add Teachers", "Edit Teachers", "Delete Teachers"] },
  { category: "Attendance", permissions: ["View Attendance", "Mark Attendance", "Generate Reports"] },
  { category: "Exams", permissions: ["View Exams", "Create Exams", "Grade Exams", "Publish Results"] },
  { category: "Communication", permissions: ["Send Messages", "Create Announcements", "Moderate Forums"] },
  { category: "Settings", permissions: ["Access Settings", "Manage System", "Configure Modules"] },
];

const userColumns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
  { key: 'role', header: 'Role' },
  { key: 'status', header: 'Status' },
  { key: 'lastLogin', header: 'Last Login' },
];

const roleColumns = [
  { key: 'id', header: 'ID' },
  { key: 'name', header: 'Name' },
  { key: 'users', header: 'Users' },
  { key: 'permissions', header: 'Permissions' },
  { key: 'description', header: 'Description' },
];

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState("users");
  
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-gray-800">User Management</h1>
                <p className="text-gray-500">Manage users, roles and permissions</p>
              </div>
              <div className="flex gap-2">
                {activeTab !== "permissions" && (
                  <Button size="sm">
                    <Plus size={16} className="mr-1" />
                    Add {activeTab === "users" ? "User" : "Role"}
                  </Button>
                )}
              </div>
            </div>
            
            <Tabs defaultValue="users" onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="roles">Roles</TabsTrigger>
                <TabsTrigger value="permissions">Permissions</TabsTrigger>
              </TabsList>
              
              <TabsContent value="users">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search users..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Roles</option>
                        <option>Administrator</option>
                        <option>Teacher</option>
                        <option>Parent</option>
                        <option>Student</option>
                        <option>Staff</option>
                      </select>
                      <select className="text-sm border rounded-md px-2 py-1.5">
                        <option>All Status</option>
                        <option>Active</option>
                        <option>Inactive</option>
                      </select>
                    </div>
                  </div>
                  
                  <DataTable 
                    columns={userColumns} 
                    data={usersData}
                    renderCell={(row, column) => {
                      if (column.key === 'status') {
                        const getStatusColor = (status: string) => {
                          switch (status) {
                            case 'Active': return 'bg-green-100 text-green-800';
                            case 'Inactive': return 'bg-gray-100 text-gray-800';
                            default: return 'bg-gray-100 text-gray-800';
                          }
                        };
                        
                        return (
                          <Badge className={getStatusColor(row[column.key])}>
                            {row[column.key]}
                          </Badge>
                        );
                      }
                      
                      if (column.key === 'role') {
                        const getRoleColor = (role: string) => {
                          switch (role) {
                            case 'Administrator': return 'bg-purple-100 text-purple-800';
                            case 'Teacher': return 'bg-blue-100 text-blue-800';
                            case 'Parent': return 'bg-amber-100 text-amber-800';
                            case 'Student': return 'bg-green-100 text-green-800';
                            case 'Staff': return 'bg-cyan-100 text-cyan-800';
                            default: return 'bg-gray-100 text-gray-800';
                          }
                        };
                        
                        return (
                          <Badge className={getRoleColor(row[column.key])}>
                            {row[column.key]}
                          </Badge>
                        );
                      }
                      
                      return row[column.key];
                    }}
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="roles">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-1.5">
                      <Search size={16} className="text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search roles..."
                        className="bg-transparent border-none outline-none text-sm w-60"
                      />
                    </div>
                  </div>
                  
                  <DataTable 
                    columns={roleColumns} 
                    data={rolesData}
                    renderCell={(row, column) => {
                      if (column.key === 'name') {
                        const getRoleColor = (role: string) => {
                          switch (role) {
                            case 'Administrator': return 'bg-purple-100 text-purple-800';
                            case 'Teacher': return 'bg-blue-100 text-blue-800';
                            case 'Parent': return 'bg-amber-100 text-amber-800';
                            case 'Student': return 'bg-green-100 text-green-800';
                            case 'Staff': return 'bg-cyan-100 text-cyan-800';
                            default: return 'bg-gray-100 text-gray-800';
                          }
                        };
                        
                        return (
                          <Badge className={getRoleColor(row[column.key])}>
                            {row[column.key]}
                          </Badge>
                        );
                      }
                      return row[column.key];
                    }}
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="permissions">
                <div className="bg-white rounded-lg shadow-sm p-4">
                  {permissionsData.map((category, index) => (
                    <div key={index} className="mb-6 last:mb-0">
                      <h3 className="font-medium text-lg mb-2 flex items-center">
                        <Shield size={18} className="mr-2 text-primary-500" />
                        {category.category}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 pl-7">
                        {category.permissions.map((permission, idx) => (
                          <div key={idx} className="flex items-center">
                            <input type="checkbox" id={`perm-${index}-${idx}`} className="rounded text-primary border-gray-300 mr-2" />
                            <label htmlFor={`perm-${index}-${idx}`} className="text-sm">{permission}</label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  
                  <div className="mt-6 flex justify-end">
                    <Button>Save Permissions</Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default UserManagement;
