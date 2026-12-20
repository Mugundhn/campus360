
import React, { useState } from 'react';
import { SidebarProvider } from "@/components/ui/sidebar";
import Navbar from '../../components/ui/Navbar';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { toast } from "@/hooks/use-toast";

const Settings = () => {
  // State for the current currency
  const [currency, setCurrency] = useState("USD");
  
  // Form setup for general settings
  const generalForm = useForm({
    defaultValues: {
      schoolName: "Campus360 Academy",
      email: "info@campus360.edu",
      phone: "+1 (555) 123-4567",
      address: "123 Education Street, Learning City, 54321"
    }
  });

  // Form setup for appearance settings
  const appearanceForm = useForm({
    defaultValues: {
      theme: "light",
      primaryColor: "#3b82f6",
      fontSize: "medium"
    }
  });
  
  // Form setup for currency settings
  const currencyForm = useForm({
    defaultValues: {
      currency: currency,
      currencySymbol: "$",
      currencyPosition: "before"
    }
  });

  // Function to handle currency change
  const handleCurrencyChange = (data: any) => {
    setCurrency(data.currency);
    
    // Update the currency symbol based on the selected currency
    const symbols: Record<string, string> = {
      "USD": "$",
      "EUR": "€",
      "GBP": "£",
      "INR": "₹",
      "JPY": "¥",
      "CNY": "¥",
      "AUD": "A$",
      "CAD": "C$"
    };
    
    // Show success toast
    toast({
      title: "Currency updated",
      description: `Currency changed to ${data.currency} (${symbols[data.currency] || data.currency})`,
    });
  };

  // Function to handle general settings save
  const onGeneralSubmit = (data: any) => {
    toast({
      title: "General settings saved",
      description: "Your changes have been applied successfully.",
    });
  };

  // Function to handle appearance settings save
  const onAppearanceSubmit = (data: any) => {
    toast({
      title: "Appearance settings saved",
      description: "Your changes have been applied successfully.",
    });
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <Navbar title="Settings" />
          <div className="p-4 md:p-6 bg-gray-50 flex-1 overflow-y-auto">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-gray-800">System Settings</h1>
              <p className="text-gray-500">Configure your Campus360 environment</p>
            </div>
            
            <Tabs defaultValue="general" className="space-y-4">
              <TabsList className="grid grid-cols-3 md:grid-cols-5 lg:w-[600px]">
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="currency">Currency</TabsTrigger>
                <TabsTrigger value="appearance">Appearance</TabsTrigger>
                <TabsTrigger value="notifications">Notifications</TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
              </TabsList>
              
              <TabsContent value="general">
                <Card>
                  <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                    <CardDescription>
                      Manage your school information and contact details.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...generalForm}>
                      <form onSubmit={generalForm.handleSubmit(onGeneralSubmit)} className="space-y-4">
                        <FormField
                          control={generalForm.control}
                          name="schoolName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>School Name</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormDescription>
                                This is how your school will be displayed throughout the system.
                              </FormDescription>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={generalForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contact Email</FormLabel>
                              <FormControl>
                                <Input {...field} type="email" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={generalForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contact Phone</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={generalForm.control}
                          name="address"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>School Address</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        
                        <Button type="submit">Save Changes</Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="currency">
                <Card>
                  <CardHeader>
                    <CardTitle>Currency Settings</CardTitle>
                    <CardDescription>
                      Configure the currency used throughout the system for fees, salaries, and other financial transactions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...currencyForm}>
                      <form onSubmit={currencyForm.handleSubmit(handleCurrencyChange)} className="space-y-4">
                        <FormField
                          control={currencyForm.control}
                          name="currency"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Currency</FormLabel>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a currency" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="USD">US Dollar (USD)</SelectItem>
                                  <SelectItem value="EUR">Euro (EUR)</SelectItem>
                                  <SelectItem value="GBP">British Pound (GBP)</SelectItem>
                                  <SelectItem value="INR">Indian Rupee (INR)</SelectItem>
                                  <SelectItem value="JPY">Japanese Yen (JPY)</SelectItem>
                                  <SelectItem value="CNY">Chinese Yuan (CNY)</SelectItem>
                                  <SelectItem value="AUD">Australian Dollar (AUD)</SelectItem>
                                  <SelectItem value="CAD">Canadian Dollar (CAD)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Select the primary currency for your institution.
                              </FormDescription>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={currencyForm.control}
                          name="currencySymbol"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Currency Symbol</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormDescription>
                                The symbol displayed for the selected currency (e.g., $, €, £).
                              </FormDescription>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={currencyForm.control}
                          name="currencyPosition"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Symbol Position</FormLabel>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select position" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="before">Before amount ($100)</SelectItem>
                                  <SelectItem value="after">After amount (100$)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Choose where to display the currency symbol relative to the amount.
                              </FormDescription>
                            </FormItem>
                          )}
                        />
                        
                        <Button type="submit">Update Currency</Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="appearance">
                <Card>
                  <CardHeader>
                    <CardTitle>Appearance Settings</CardTitle>
                    <CardDescription>
                      Customize how Campus360 looks for all users.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...appearanceForm}>
                      <form onSubmit={appearanceForm.handleSubmit(onAppearanceSubmit)} className="space-y-4">
                        <FormField
                          control={appearanceForm.control}
                          name="theme"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Theme</FormLabel>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select theme" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="light">Light</SelectItem>
                                  <SelectItem value="dark">Dark</SelectItem>
                                  <SelectItem value="system">System</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Choose the default theme for all users.
                              </FormDescription>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={appearanceForm.control}
                          name="primaryColor"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Primary Color</FormLabel>
                              <div className="flex gap-2 items-center">
                                <FormControl>
                                  <Input {...field} type="text" />
                                </FormControl>
                                <Input 
                                  type="color" 
                                  value={field.value}
                                  onChange={(e) => field.onChange(e.target.value)}
                                  className="w-12 h-8 p-1 rounded"
                                />
                              </div>
                              <FormDescription>
                                The main accent color used throughout the system.
                              </FormDescription>
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={appearanceForm.control}
                          name="fontSize"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Font Size</FormLabel>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select font size" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="small">Small</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="large">Large</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormDescription>
                                Default font size for the interface.
                              </FormDescription>
                            </FormItem>
                          )}
                        />
                        
                        <Button type="submit">Save Appearance</Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="notifications">
                <Card>
                  <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>
                      Configure system notifications and alerts.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-500">Notification settings will be available soon.</p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="security">
                <Card>
                  <CardHeader>
                    <CardTitle>Security Settings</CardTitle>
                    <CardDescription>
                      Configure security policies and password requirements.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-500">Security settings will be available soon.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Settings;
