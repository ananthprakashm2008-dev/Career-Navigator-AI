import { MainLayout } from "@/components/layout/main-layout";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/hooks/use-auth";
import { 
  useGetEmployee, 
  getGetEmployeeQueryKey, 
  useUpdateEmployee, 
  useGetEmployeeSkills, 
  getGetEmployeeSkillsQueryKey,
  useAddEmployeeSkill
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";

const profileSchema = z.object({
  name: z.string().min(2),
  position: z.string().min(2),
  department: z.string().min(2),
  careerGoals: z.string().optional(),
  yearsOfExperience: z.coerce.number().min(0)
});

const skillSchema = z.object({
  skillName: z.string().min(1),
  category: z.string().min(1),
  proficiency: z.coerce.number().min(1).max(5),
  yearsUsed: z.coerce.number().min(0).optional()
});

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const employeeId = user?.employeeId || 0;

  const { data: employee, isLoading: isLoadingProfile } = useGetEmployee(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeQueryKey(employeeId) }
  });

  const { data: skills, isLoading: isLoadingSkills } = useGetEmployeeSkills(employeeId, {
    query: { enabled: !!employeeId, queryKey: getGetEmployeeSkillsQueryKey(employeeId) }
  });

  const updateProfile = useUpdateEmployee();
  const addSkill = useAddEmployeeSkill();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      position: "",
      department: "",
      careerGoals: "",
      yearsOfExperience: 0
    }
  });

  const skillForm = useForm<z.infer<typeof skillSchema>>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      skillName: "",
      category: "",
      proficiency: 3,
      yearsUsed: 1
    }
  });

  const [isSkillDialogOpen, setIsSkillDialogOpen] = useState(false);

  useEffect(() => {
    if (employee) {
      form.reset({
        name: employee.name,
        position: employee.position,
        department: employee.department,
        careerGoals: employee.careerGoals || "",
        yearsOfExperience: employee.yearsOfExperience
      });
    }
  }, [employee, form]);

  const onSubmit = (data: z.infer<typeof profileSchema>) => {
    updateProfile.mutate({
      id: employeeId,
      data
    }, {
      onSuccess: () => {
        toast({ title: "Profile updated", description: "Your profile has been saved successfully." });
        queryClient.invalidateQueries({ queryKey: getGetEmployeeQueryKey(employeeId) });
      }
    });
  };

  const onAddSkill = (data: z.infer<typeof skillSchema>) => {
    addSkill.mutate({
      id: employeeId,
      data
    }, {
      onSuccess: () => {
        toast({ title: "Skill added", description: "Your skill has been added successfully." });
        queryClient.invalidateQueries({ queryKey: getGetEmployeeSkillsQueryKey(employeeId) });
        setIsSkillDialogOpen(false);
        skillForm.reset();
      }
    });
  };

  if (!employeeId) return <MainLayout><div className="p-8">No employee profile linked to this account.</div></MainLayout>;

  return (
    <MainLayout>
      <PageHeader 
        title="My Profile" 
        description="Manage your personal information, career goals, and skills."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Update your job title, department, and career aspirations.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingProfile ? (
                <div className="h-64 flex items-center justify-center">Loading...</div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="yearsOfExperience"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Years of Experience</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="position"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Position</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="department"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Department</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="careerGoals"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Career Goals</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Where do you see yourself in 3-5 years?" 
                              className="h-24"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end">
                      <Button type="submit" disabled={updateProfile.isPending}>
                        {updateProfile.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle>My Skills</CardTitle>
                <CardDescription>Tracked competencies</CardDescription>
              </div>
              <Dialog open={isSkillDialogOpen} onOpenChange={setIsSkillDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">Add Skill</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Skill</DialogTitle>
                    <DialogDescription>Add a skill to your profile to improve recommendations.</DialogDescription>
                  </DialogHeader>
                  <Form {...skillForm}>
                    <form onSubmit={skillForm.handleSubmit(onAddSkill)} className="space-y-4">
                      <FormField
                        control={skillForm.control}
                        name="skillName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Skill Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. React, Project Management" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={skillForm.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Frontend">Frontend</SelectItem>
                                <SelectItem value="Backend">Backend</SelectItem>
                                <SelectItem value="Design">Design</SelectItem>
                                <SelectItem value="Management">Management</SelectItem>
                                <SelectItem value="Data">Data</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={skillForm.control}
                          name="proficiency"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Proficiency (1-5)</FormLabel>
                              <FormControl>
                                <Input type="number" min="1" max="5" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={skillForm.control}
                          name="yearsUsed"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Years Used</FormLabel>
                              <FormControl>
                                <Input type="number" min="0" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={addSkill.isPending}>Add Skill</Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {isLoadingSkills ? (
                <div className="py-8 text-center text-muted-foreground">Loading skills...</div>
              ) : skills && skills.length > 0 ? (
                <div className="space-y-4">
                  {skills.map(skill => (
                    <div key={skill.id} className="flex justify-between items-center p-3 border rounded-lg bg-card">
                      <div>
                        <div className="font-medium">{skill.skillName}</div>
                        <div className="text-xs text-muted-foreground">{skill.category} • {skill.yearsUsed} yrs</div>
                      </div>
                      <Badge variant="secondary">Lvl {skill.proficiency}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground border rounded-lg border-dashed">
                  No skills added yet. Add skills to get better career recommendations.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
