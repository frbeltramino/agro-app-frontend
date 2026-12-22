# Plan: enlaces de registro y recuperación de contraseña

## Objetivo

Facilitar el acceso desde la pantalla de inicio de sesión al registro de una cuenta y a la futura recuperación de contraseña, manteniendo la navegación dentro de la aplicación.

## Estado actual

- La pantalla de inicio de sesión está en `src/auth/login/Login.tsx`.
- Ya existe la ruta `/auth/register`, declarada en `src/App.tsx`, y la pantalla de registro está en `src/auth/register/Register.tsx`.
- No existe todavía una pantalla ni una ruta para recuperar la contraseña.
- El envío de OTP del registro es provisional: la implementación actual contiene datos de prueba y no está conectada al envío OTP real.

## Cambios propuestos

### 1. Agregar enlaces en el inicio de sesión

En `src/auth/login/Login.tsx`, debajo del formulario o junto al botón de demo, agregar:

- **¿No tienes perfil? Regístrate** → navegar a `/auth/register`.
- **¿Olvidaste tu contraseña? Recupérala** → navegar a `/auth/forgot-password`.

Usar `Link` de `react-router-dom` para navegar sin recargar la página. Mantener el estilo visual de la tarjeta y asegurar que los enlaces sean visibles, accesibles con teclado y legibles en móvil.

### 2. Crear la pantalla de recuperación

Crear una pantalla, por ejemplo `src/auth/forgot-password/ForgotPassword.tsx`, reutilizando los componentes visuales de autenticación (`Card`, `Input`, `Button`, `Label`, `CustomLogo` y `PasswordInput`).

Flujo previsto:

1. La persona ingresa su email.
2. La aplicación solicita el envío de un código OTP mediante el futuro servicio.
3. La persona ingresa el OTP recibido.
4. La aplicación verifica el código con el backend.
5. Si es válido, permite establecer y confirmar una nueva contraseña.
6. Al completar el cambio, muestra confirmación y ofrece volver al inicio de sesión.

La pantalla puede implementarse inicialmente como interfaz, pero no debe simular un envío exitoso ni permitir cambiar la contraseña hasta que exista el servicio correspondiente.

### 3. Declarar la nueva ruta

En `src/App.tsx`, importar la nueva pantalla y declarar la ruta pública `/auth/forgot-password`, junto a las rutas de login y registro.

### 4. Conectar los servicios OTP cuando estén disponibles

Usar la misma tabla de OTP y dos servicios compartidos para registro y recuperación de contraseña: uno para crear/enviar el código y otro para verificarlo. Ambos reciben el propósito del flujo:

- Crear/enviar OTP: email y propósito (`register` o `password_reset`).
- Verificar OTP: email, código y el mismo propósito.

La tabla debe distinguir el propósito del OTP; no basta con buscar solo por correo, porque un código solicitado para registrarse no debe servir para restablecer una contraseña, ni viceversa. Si una persona solicita otro código para el mismo propósito, el backend debe definir cuál queda vigente.

Después de verificar correctamente el OTP, llamar a una operación del backend que elimine ese código para que no pueda volver a usarse. La verificación y el borrado deberían ocurrir de forma atómica para evitar que dos solicitudes concurrentes validen el mismo código. El borrado debe identificar el registro exacto o filtrar por email y propósito (`register` o `password_reset`); borrar solo por email podría eliminar un código vigente de otro flujo.

Para proteger también la operación posterior (crear la cuenta o cambiar la contraseña), el backend puede completar la verificación junto con esa operación o emitir una autorización temporal de un solo uso, ligada al email y al propósito. El cambio de contraseña siempre debe validarse y ejecutarse en el backend. Un OTP incorrecto no debería borrar el código vigente; deben aplicarse expiración y límite de intentos.

No guardar contraseñas ni códigos OTP en almacenamiento del navegador ni incluir secretos o credenciales fijas en el código cliente. Añadir expiración, límite de intentos y control de frecuencia de solicitudes; responder de forma que no revele si un email existe cuando se solicita recuperación.

### 5. Revisar el flujo de registro existente

Al implementar el servicio real:

- Eliminar los valores de email, código y nombre escritos directamente en el manejador de envío.
- Usar el email ingresado por la persona y esperar (`await`) la respuesta del servicio.
- Mostrar el paso OTP únicamente si el envío terminó correctamente.
- Mantener la verificación OTP existente solo si corresponde al contrato real del backend.
- Mostrar errores entendibles y controlar el estado de carga para evitar solicitudes duplicadas.

## Criterios de aceptación

- Desde el login, el enlace de registro abre `/auth/register`.
- Desde el login, el enlace de recuperación abre `/auth/forgot-password`.
- La ruta de recuperación no requiere una sesión iniciada.
- Los enlaces funcionan con navegación interna y son accesibles por teclado.
- La interfaz no informa que se envió o verificó un OTP si el servicio todavía no está conectado.
- Los OTP de registro y recuperación se validan por separado mediante un propósito asociado, aunque compartan tabla y servicios.
- El flujo real de recuperación cambia la contraseña únicamente después de validar el OTP en el backend.

## Orden sugerido de trabajo

1. Agregar ambos enlaces al login y comprobar la navegación.
2. Crear la pantalla y declarar la ruta de recuperación, inicialmente con estado claramente no conectado al servicio.
3. Implementar o conectar el envío y la verificación OTP del registro.
4. Implementar los servicios de OTP y cambio de contraseña para recuperación.
5. Probar los casos de éxito, código incorrecto, expiración, errores de red y reenvío del código.
