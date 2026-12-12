import { mailtoUrl } from "./mailto-url.ts";

function fieldsOf(form: HTMLFormElement) {
  return [...form.querySelectorAll(".mail-field")].map((field) => ({
    label: (field.querySelector("label")?.textContent ?? "").replace(/\*$/, ""),
    value: field.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")?.value ?? "",
  }));
}

function emailFrom(form: HTMLFormElement): void {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const address = form.getAttribute("action")?.replace(/^mailto:/, "") ?? "";
    const subject = form.querySelector<HTMLInputElement>('input[name="subject"]')?.value ?? "";
    openEmail(mailtoUrl(address, subject, fieldsOf(form)));
  });
}

function openEmail(url: string): void {
  const link = document.createElement("a");
  link.href = url;
  document.body.append(link);
  link.click();
  link.remove();
}

document.querySelectorAll<HTMLFormElement>("[data-mail-form]").forEach(emailFrom);
