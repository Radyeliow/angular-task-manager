import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

export interface taskItem {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  userId: number;
}

export interface userAccount{
  id : number;
  name : string;
  email : string;
  password ?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TaskServices {

  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = 'https://jsonplaceholder.typicode.com/todos';

  // يبدأ السجنال فارغاً تماماً وينتظر تحديد مصدر البيانات الأصح
  private taskList = signal<taskItem[]>([]);
  currentUser = signal<userAccount | null>(null);
  private userDirectory = signal<userAccount[]>([]);

constructor() {

  const directory = localStorage.getItem('appUserDirectory');
  if (directory) {
    this.userDirectory.set(JSON.parse(directory));
  }
  const savedUser = localStorage.getItem('activeUser');
  if (savedUser){
    const userObj = JSON.parse(savedUser);
    this.currentUser.set(userObj);
    this.readFromLocalStorage(userObj.id);
  }
   // 👈 جلب البيانات فوراً عند إنشاء الخدمة

  }

  private readFromLocalStorage(userId: number): boolean {
    const savedData = localStorage.getItem(`saveTasks_user_${userId}`);
    if (savedData) {
      this.taskList.set(JSON.parse(savedData));
      return true;
    }
    this.taskList.set([]); // إذا كان مستخدم جديد، تبدأ لوحته فارغة ونظيفة
    return false;
  }

  registerNewUser(accountData:Omit<userAccount,'id'>):boolean{
    const emailExists = this.userDirectory().some(user => user.email === accountData.email);
    if(emailExists){
      console.warn('⚠️ البريد الإلكتروني مستخدم مسبقاً، يرجى اختيار بريد آخر.');
      return false;
    }
    const newUserId = Date.now();
    const newAccount: userAccount = {
      id: newUserId,
      name: accountData.name,
      email: accountData.email,
      password: accountData.password
    }

    this.userDirectory.update(users => [...users, newAccount]);
    localStorage.setItem('appUserDirectory', JSON.stringify(this.userDirectory()));
    console.log('✅ تم إنشاء حساب جديد بنجاح:', newAccount);
   // بعد إنشاء الحساب، يمكن تسجيل الدخول مباشرةً
    this.loginUser(newAccount);
    return true;
  }

   authenticateUser(email:string , password:string):string | null{

    const foundUser = this.userDirectory().find(user => user.email === email );

    if(!foundUser)return '⚠️ البريد الإلكتروني غير مسجل لدينا، يرجى إنشاء حساب أولاً.';
    if(foundUser.password !== password)return '⚠️ كلمة المرور غير صحيحة، يرجى المحاولة مجدداً.';

    //login wait
    this.loginUser(foundUser);
    return null; // إذا كان كل شيء صحيح، لا توجد رسالة خطأ
  }

   loginUser(user:Omit<userAccount, 'password'>){
    const cleanUserSession =user;
    this.currentUser.set(cleanUserSession);
    localStorage.setItem('activeUser', JSON.stringify(cleanUserSession));
    if(!this.readFromLocalStorage(user.id)){
      this.loadTasksFromServer();
  }
  this.router.navigate(['/']);

  }

  logoutUser(){
    this.currentUser.set(null);
    localStorage.removeItem('activeUser');
    this.taskList.set([]);
    this.router.navigate(['/auth']);
  }



  // دالة الـ GET جلب البيانات من الإنترنت
  loadTasksFromServer() {
    const user = this.currentUser();
    if (!user){
      console.warn('⚠️ لا يوجد مستخدم حالي، لا يمكن جلب المهام من السيرفر.');
      return;
    }

    if (this.readFromLocalStorage(user.id)) {
      console.log('✅ تم تحميل المهام من الذاكرة المحلية بنجاح.');
      return;
    }
    const mockId = (user.id % 10) + 1;
    // إذا كانت هذه أول مرة يفتح فيها المستخدم الموقع والذاكرة فارغة، اذهب واجلب الـ 5 كروت
    this.http.get<taskItem[]>(`${this.apiUrl}?userId=${mockId}`).subscribe({
      next: (data) => {
        const readyTasks = data.map(task => ({
          id: task.id,
          title: task.title,
          description: 'هذه المهمة تم سحبها حية وديناميكياً عبر شبكة الإنترنت من سيرفر خارجي! 🌐',
          completed: task.completed,
          createdAt: new Date(),
          userId: user.id
        }));
        this.taskList.set(readyTasks);
        this.saveTasksLocal();     // حفظهم فوراً في المتصفح ليكونوا خط الدفاع القادم
      },
      error: (err) => console.error('❌ خطأ شبكة خارجي في الـ GET:', err)
    });
     // حفظهم فوراً في المتصفح ليكونوا خط الدفاع القادم
  }

  // دالة الـ POST لإرسال مهمة جديدة أونلاين
  createNewTaskOnServer(title: string, description: string) {
    const user = this.currentUser();
    if (!user) return;


    this.http.post<taskItem>(this.apiUrl, { title, completed: false, userId: user.id }).subscribe({
      next: (savedResponse) => {
        console.log('✨ تم حفظ المهمة على السيرفر أونلاين بنجاح:', savedResponse);

        const validatedTask: taskItem = {
          id:  Date.now(),
          title: savedResponse.title,
          description: description, // قراءة النص المحلي للاستمارة لملء الكارت
          completed: false,
          userId: user.id,
          createdAt: new Date()
        };

        // إدراج الكارت الجديد في أول اللوحة وتحديث الذاكرة
        this.taskList.update(tasks => [...tasks,validatedTask]);
         this.saveTasksLocal();
      },
      error: (err) => console.error('❌ فشل إرسال وحفظ المهمة عبر الـ POST:', err)
    });
    // حفظهم فوراً في المتصفح ليكونوا خط الدفاع القادم
  }


  updateTask(id:number , updatedTitle:string , updatedDescription:string){
    this.taskList.update(tasks =>
      tasks.map(task =>
        task.id == id ?{...task, title: updatedTitle, description: updatedDescription } :task

      )
    )
    this.saveTasksLocal(); // تحديث المتصفح فوراً لحفظ التعديلات
  }

  completedtasks = computed(() => this.taskList().filter(task => task.completed));
  activetasks = computed(() => this.taskList().filter(task => !task.completed));

  // دالة الحذف المحدثة
  deleteTask(id: number) {
    this.taskList.update(tasks => tasks.filter(task => task.id != id));
    this.saveTasksLocal(); // تحديث المتصفح فوراً ليمسح العنصر من الذاكرة
  }

  // دالة تبديل الحالة المحدثة
  toggleTaskStatus(id: number) {
    this.taskList.update(tasks =>
      tasks.map(task => task.id == id ? { ...task, completed: !task.completed } : task)
    );
    this.saveTasksLocal(); // تحديث المتصفح فوراً لحفظ الشطب واللون الأخضر
  }

  private saveTasksLocal() {
    const user = this.currentUser();
  if (user) {
    // 👈 الحفظ برقم الـ ID الديناميكي لمنع تداخل الحسابات والمهام
    localStorage.setItem(`saveTasks_user_${user.id}`, JSON.stringify(this.taskList()));
  }
  }

  tasks = this.taskList.asReadonly();

}
