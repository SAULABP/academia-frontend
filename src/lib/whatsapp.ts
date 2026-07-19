// Abre WhatsApp con un mensaje prellenado hacia un número
export function abrirWhatsApp(telefono: string | null | undefined, mensaje: string) {
    if (!telefono) {
      alert("Este alumno no tiene teléfono de apoderado registrado.");
      return;
    }
  
    // Limpiar el número: quitar espacios, guiones, paréntesis
    let numero = telefono.replace(/[\s\-()]/g, "");
  
    // Si no tiene código de país, asumir Perú (+51)
    if (!numero.startsWith("+") && !numero.startsWith("51")) {
      numero = "51" + numero;
    }
    numero = numero.replace("+", "");
  
    // Codificar el mensaje para la URL
    const textoCodificado = encodeURIComponent(mensaje);
  
    // Abrir wa.me en una pestaña nueva
    const url = `https://wa.me/${numero}?text=${textoCodificado}`;
    window.open(url, "_blank");
  }