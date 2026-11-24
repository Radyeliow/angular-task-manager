import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskServices } from '../../services/task-services';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-auth',
  styleUrl: './auth.scss',
  templateUrl: './auth.html',
  
})
export class Auth {
  private fb = inject(FormBuilder);
  private taskService = inject(TaskServices);

  // 👈 سجنال ذكي للتحكم في نمط الشاشة: true يعني تسجيل دخول، false يعني إنشاء حساب جديد
  isLoginMode = signal<boolean>(true);

  // سجنال لإظهار رسائل الخطأ للمستخدم بشكل أنيق
  errorMessage = signal<string | null>(null);

  // بناء الاستمارة الموحدة والمحمية بالشروط
  authForm = this.fb.group({
    name: ['', [Validators.minLength(3)]], // الاسم مطلوب فقط في حالة إنشاء الحساب
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  // التبديل بين وضع الدخول ووضع إنشاء الحساب اللحظي
  toggleMode() {
    this.isLoginMode.update(mode => !mode);
    this.errorMessage.set(null);
    this.authForm.reset();
  }

  onSubmit() {
    if (this.authForm.invalid) return;

    const { name, email, password } = this.authForm.value;

    if (this.isLoginMode()) {
      // 🔑 وضع تسجيل الدخول: التحقق من الهوية
      const result = this.taskService.authenticateUser(email!, password!);
      if (result === 'email_not_found') {
        this.errorMessage.set('⚠️ هذا البريد الإلكتروني غير مسجل لدينا!');
      } else if (result === 'invalid_password') {
        this.errorMessage.set('⚠️ كلمة المرور التي أدخلتها غير صحيحة!');
      }
    } else {
      // 📝 وضع إنشاء حساب جديد: ربطه بالدليل المعزول
      if (!name || name.trim().length < 3) {
        this.errorMessage.set('⚠️ يرجى إدخال اسم ثلاثي صحيح لا يقل عن 3 أحرف!');
        return;
      }

      const success = this.taskService.registerNewUser({ name: name!, email: email!, password: password! });
      if (!success) {
        this.errorMessage.set('⚠️ هذا البريد الإلكتروني مسجل بالفعل بحساب آخر!');
      }
    }
  }
}
