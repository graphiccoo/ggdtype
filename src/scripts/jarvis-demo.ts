/*
 * El Jarvis de prueba del caso: la ventana, la rueda y el sonido.
 *
 * La ventana sigue el patrón del configurador de Perfiles: un <dialog>
 * modal, el scroll de fondo bloqueado y el foco de vuelta a la puerta al
 * cerrar. La rueda es la del Jarvis real, también en móvil: anclada
 * abajo, solo el arco de arriba, el disco gira bajo una aguja fija y se
 * esconde al hacer scroll. «Móvil» se decide por el ancho de la pantalla
 * de la demo (la ventana estrecha o el marco de teléfono), no por la
 * ventana del navegador.
 *
 * El sonido arranca apagado. Solo se crea el AudioContext cuando alguien
 * lo enciende, y ese clic es el gesto que el navegador pide para sonar.
 */
import { createScrollLock } from './scroll-lock';
import { textosCliente } from './textos-cliente';

type AreaCliente = { id: string; nombre: string; abre: boolean };

/* ---------- Sonido: el tic de cada paso, sintetizado ---------- */

let ctx: AudioContext | null = null;
let ruido: AudioBuffer | null = null;
let sonidoActivo = false;

function prepararAudio() {
	if (ctx) return ctx;
	const AC =
		window.AudioContext ||
		(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
	if (!AC) return null;
	ctx = new AC();
	const sr = ctx.sampleRate;
	// Tic: 12 ms de ruido con caída exponencial muy rápida.
	ruido = ctx.createBuffer(1, Math.floor(sr * 0.012), sr);
	const datos = ruido.getChannelData(0);
	for (let i = 0; i < datos.length; i++) {
		datos[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.0012));
	}
	return ctx;
}

function tic() {
	if (!sonidoActivo || !ctx || !ruido) return;
	if (ctx.state === 'suspended') ctx.resume().catch(() => {});
	const src = ctx.createBufferSource();
	src.buffer = ruido;
	const filtro = ctx.createBiquadFilter();
	filtro.type = 'bandpass';
	filtro.frequency.value = 3200;
	filtro.Q.value = 1.2;
	const volumen = ctx.createGain();
	volumen.gain.value = 0.35;
	src.connect(filtro).connect(volumen).connect(ctx.destination);
	src.start();
}

/* El golpe de la rueda al esconderse o salir en el móvil: el mismo que
   en el Jarvis real (src/scripts/sonido.ts, `mecanismo`). El tic filtrado
   más grave, como el roce del mecanismo, y un seno que cae, como el tope.
   Sube un poco más agudo al salir que al guardarse. */
function mecanismo(subir: boolean) {
	if (!sonidoActivo || !ctx || !ruido) return;
	if (ctx.state === 'suspended') ctx.resume().catch(() => {});
	const t = ctx.currentTime + 0.005;
	const src = ctx.createBufferSource();
	src.buffer = ruido;
	const bp = ctx.createBiquadFilter();
	bp.type = 'bandpass';
	bp.frequency.value = subir ? 1400 : 1100;
	bp.Q.value = 1.4;
	const gc = ctx.createGain();
	gc.gain.value = 0.6;
	src.connect(bp).connect(gc).connect(ctx.destination);
	src.start(t);
	const f = subir ? 150 : 120;
	const o = ctx.createOscillator();
	o.type = 'sine';
	o.frequency.setValueAtTime(f, t);
	o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.06);
	const g = ctx.createGain();
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(0.32, t + 0.004);
	g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
	o.connect(g).connect(ctx.destination);
	o.start(t);
	o.stop(t + 0.1);
}

/* ---------- Montaje ---------- */

export function montarJarvisDemo() {
	const dialogo = document.querySelector<HTMLDialogElement>('[data-jv-dialogo]');
	const puerta = document.querySelector<HTMLElement>('[data-jv-puerta]');
	const abrirBoton = puerta?.querySelector<HTMLButtonElement>('[data-jv-abrir]');
	const raiz = dialogo?.querySelector<HTMLElement>('[data-rueda]');
	const datosJson = dialogo?.querySelector<HTMLElement>('[data-jv-datos]');
	if (!dialogo || !puerta || !abrirBoton || !raiz || !datosJson) return;

	/* Con JS, la puerta ocupa el sitio de la nota. */
	document.querySelector('[data-jv-sinjs]')?.remove();
	puerta.hidden = false;

	const datos: AreaCliente[] = JSON.parse(datosJson.textContent || '[]');
	const t = textosCliente();
	const n = datos.length;
	const paso = 360 / n;

	const radios = [...raiz.querySelectorAll<HTMLButtonElement>('.posicion')];
	const centro = raiz.querySelector<HTMLButtonElement>('[data-centro]')!;
	const ir = raiz.querySelector<HTMLButtonElement>('[data-jv-ir]')!;
	const pantalla = dialogo.querySelector<HTMLElement>('.jv-pantalla')!;
	/* El mismo corte que el @container jv del CSS. */
	const movil = () => pantalla.clientWidth <= 760;
	const centroNombre = raiz.querySelector<HTMLElement>('[data-centro-nombre]')!;
	const centroAccion = raiz.querySelector<HTMLElement>('[data-centro-accion]')!;
	const paneles = [...dialogo.querySelectorAll<HTMLElement>('[data-area]')];
	const anuncio = dialogo.querySelector<HTMLElement>('[data-jv-anuncio]')!;
	const inicio = dialogo.querySelector<HTMLElement>('[data-jv-inicio]')!;
	const detalles = [...dialogo.querySelectorAll<HTMLElement>('[data-jv-detalle]')];
	const scrollVentana = dialogo.querySelector<HTMLElement>('[data-jv-scroll]')!;
	const cerrar = dialogo.querySelector<HTMLButtonElement>('[data-jv-cerrar]')!;
	const botonSonido = dialogo.querySelector<HTMLButtonElement>('[data-jv-sonido]')!;
	const textoSonido = dialogo.querySelector<HTMLElement>('[data-jv-sonido-texto]')!;
	const quieto = matchMedia('(prefers-reduced-motion: reduce)');
	const marco = dialogo.querySelector<HTMLElement>('.jv')!;
	const botonesModo = [...dialogo.querySelectorAll<HTMLButtonElement>('[data-jv-modo]')];

	let actual = 0;
	let giro = 0; // ángulo acumulado: la aguja siempre va por el camino corto

	/* ---------- Botón central: hundido al girar, sube al pararse ---------- */
	const ESPERA_PARADO = 250;
	let reloj = 0;
	let arrastrando = false;
	const parar = () => {
		if (!arrastrando) raiz.classList.add('parado');
	};
	function moverse() {
		raiz!.classList.remove('parado');
		clearTimeout(reloj);
		reloj = window.setTimeout(parar, ESPERA_PARADO);
	}

	/* Entrada del área nueva: sus piezas llegan una tras otra desde el lado
	   del que viene el giro. Con movimiento reducido, solo un fundido. */
	const PIEZAS = ':scope > h3, :scope > .lectura-cifra, .filas > li, :scope > .vacio-texto, :scope > .pie';
	function entrar(panel: HTMLElement | undefined, derecha: boolean) {
		if (!panel || !panel.animate) return;
		const desde = quieto.matches ? 'none' : `translateX(${derecha ? -32 : 32}px)`;
		panel.querySelectorAll<HTMLElement>(PIEZAS).forEach((el, k) => {
			el.getAnimations().forEach((a) => a.cancel());
			el.animate([{ opacity: 0, transform: desde }, { opacity: 1, transform: 'none' }], {
				duration: quieto.matches ? 160 : 360,
				delay: quieto.matches ? 0 : Math.min(k, 8) * 40,
				easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
				fill: 'backwards',
			});
		});
	}

	function pintarCentro() {
		const a = datos[actual];
		centroNombre.textContent = a.nombre;
		centroAccion.textContent = a.abre ? 'Abrir →' : 'En preparación';
		for (const boton of [centro, ir]) {
			if (a.abre) boton.removeAttribute('aria-disabled');
			else boton.setAttribute('aria-disabled', 'true');
			boton.setAttribute('aria-label', a.abre ? `Abrir ${a.nombre}` : `${a.nombre}: en preparación`);
		}
	}

	const pintarGiro = () => raiz!.style.setProperty('--giro', `${giro}deg`);

	/* libre: el giro ya lo marca el dedo (arrastre en móvil); aquí solo
	   cambia la selección. */
	function elegir(i: number, { enfocar = false, anunciar = false, libre = false } = {}) {
		i = ((i % n) + n) % n;
		if (i === actual) return;
		const delta = ((i - actual + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
		if (!libre) {
			giro += delta * paso;
			pintarGiro();
		}
		/* Hacia dónde se mueve lo que ves: en escritorio la aguja; en
		   móvil el disco, que va al revés. */
		const derecha = movil() ? delta < 0 : delta > 0;
		actual = i;
		moverse();
		radios.forEach((r, k) => {
			r.setAttribute('aria-checked', String(k === i));
			r.tabIndex = k === i ? 0 : -1;
		});
		paneles.forEach((p, k) => {
			p.hidden = k !== i;
		});
		entrar(paneles[i], derecha);
		pintarCentro();
		if (enfocar) radios[i].focus();
		if (anunciar) anuncio.textContent = radios[i].getAttribute('aria-label') || datos[i].nombre;
		tic();
	}

	/* ---------- Entrar en un área y volver ---------- */
	function abrirArea() {
		const a = datos[actual];
		if (!a.abre) return;
		const destino = detalles.find((d) => d.dataset.jvDetalle === a.id);
		if (!destino) return;
		inicio.hidden = true;
		destino.hidden = false;
		scrollVentana.scrollTop = 0;
		destino.querySelector<HTMLElement>('h2')?.focus();
	}

	function volver() {
		detalles.forEach((d) => {
			d.hidden = true;
		});
		inicio.hidden = false;
		scrollVentana.scrollTop = 0;
		mostrarRueda(true);
		(movil() ? ir : centro).focus();
	}

	centro.addEventListener('click', abrirArea);
	ir.addEventListener('click', abrirArea);
	dialogo.querySelectorAll<HTMLButtonElement>('[data-jv-volver]').forEach((b) => b.addEventListener('click', volver));

	/* ---------- Rueda del ratón y trackpad: un paso cada 40 px ---------- */
	let acumulado = 0;
	let ultimoPaso = 0;
	raiz.addEventListener(
		'wheel',
		(e) => {
			e.preventDefault();
			const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
			acumulado += dy;
			const ahora = performance.now();
			if (Math.abs(acumulado) >= 40 && ahora - ultimoPaso > 45) {
				elegir(actual + Math.sign(acumulado), { anunciar: true });
				acumulado = 0;
				ultimoPaso = ahora;
			}
		},
		{ passive: false },
	);

	/* ---------- Arrastre en círculo: la posición más cercana al ángulo ---------- */
	const angulo = (e: PointerEvent) => {
		const r = raiz.getBoundingClientRect();
		const a = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
		return (a + 90 + 360) % 360;
	};
	/* Móvil: el disco sigue al dedo. Girar en sentido horario trae al
	   frente el área anterior, como un dial. Al soltar encaja en la más
	   cercana; un toque sin arrastre sobre un nombre lo elige. */
	let anguloPrevio = 0;
	let recorrido = 0;
	let tocado: HTMLElement | null = null;
	const deltaAngulo = (a: number, b: number) => ((a - b + 540) % 360) - 180;
	raiz.addEventListener('pointerdown', (e) => {
		if ((e.target as HTMLElement).closest('[data-centro], [data-jv-ir]')) return;
		arrastrando = true;
		raiz.setPointerCapture(e.pointerId);
		if (movil()) {
			anguloPrevio = angulo(e);
			recorrido = 0;
			tocado = (e.target as HTMLElement).closest<HTMLElement>('.posicion');
			raiz.classList.add('arrastrando');
			return;
		}
		elegir(Math.round(angulo(e) / paso), { anunciar: true });
	});
	raiz.addEventListener('pointermove', (e) => {
		if (!arrastrando) return;
		if (!movil()) {
			elegir(Math.round(angulo(e) / paso), { anunciar: true });
			return;
		}
		const a = angulo(e);
		const d = deltaAngulo(a, anguloPrevio);
		anguloPrevio = a;
		recorrido += Math.abs(d);
		giro -= d;
		pintarGiro();
		elegir(Math.round(giro / paso), { anunciar: true, libre: true });
	});
	const soltar = () => {
		if (!arrastrando) return;
		arrastrando = false;
		moverse();
		if (!raiz.classList.contains('arrastrando')) return;
		raiz.classList.remove('arrastrando');
		if (recorrido < 3 && tocado) {
			elegir(Number(tocado.dataset.i), { anunciar: true });
		} else {
			giro = Math.round(giro / paso) * paso;
			pintarGiro();
		}
		tocado = null;
	};
	raiz.addEventListener('pointerup', soltar);
	raiz.addEventListener('pointercancel', soltar);

	/* ---------- Teclado ---------- */
	raiz.addEventListener('keydown', (e) => {
		const objetivo = e.target as HTMLElement;
		if (!objetivo.classList.contains('posicion')) return;
		const mapa: Record<string, number> = {
			ArrowRight: actual + 1,
			ArrowDown: actual + 1,
			ArrowLeft: actual - 1,
			ArrowUp: actual - 1,
			Home: 0,
			End: n - 1,
		};
		if (e.key in mapa) {
			e.preventDefault();
			elegir(mapa[e.key], { enfocar: true });
		} else if (e.key === 'Enter') {
			e.preventDefault();
			abrirArea();
		}
	});

	/* Números 1–9 en cualquier parte de la ventana, con la rueda a la vista. */
	dialogo.addEventListener('keydown', (e) => {
		if (inicio.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
		const k = Number(e.key);
		if (Number.isInteger(k) && k >= 1 && k <= n) {
			const enRueda = raiz.contains(document.activeElement);
			elegir(k - 1, { anunciar: true, enfocar: enRueda });
		}
	});

	/* ---------- Sonido: apagado hasta que se pide ---------- */
	function pintarSonido() {
		botonSonido.setAttribute('aria-pressed', String(sonidoActivo));
		textoSonido.textContent = sonidoActivo ? t.jvSonidoSi : t.jvSonidoNo;
	}
	pintarSonido();
	botonSonido.addEventListener('click', () => {
		sonidoActivo = !sonidoActivo;
		if (sonidoActivo) {
			const c = prepararAudio();
			if (!c) {
				sonidoActivo = false;
			} else {
				c.resume()
					.then(() => setTimeout(tic, 30))
					.catch(() => {});
			}
		}
		pintarSonido();
	});

	/* ---------- La ayuda de la rueda, en su (i) ---------- */
	/* Hover y foco los resuelve el CSS. En táctil no hay hover: un toque la
	   abre y otro, o tocar fuera, la cierra. */
	const info = dialogo.querySelector<HTMLElement>('[data-jv-info]');
	const infoBoton = dialogo.querySelector<HTMLButtonElement>('[data-jv-info-boton]');
	const mostrarInfo = (si: boolean) => {
		if (!info || !infoBoton) return;
		info.toggleAttribute('data-abierto', si);
		infoBoton.setAttribute('aria-expanded', String(si));
	};
	infoBoton?.addEventListener('click', () => mostrarInfo(!info!.hasAttribute('data-abierto')));
	dialogo.addEventListener('pointerdown', (e) => {
		if (info && !info.contains(e.target as Node)) mostrarInfo(false);
	});

	/* ---------- Botones de las filas: en la demo no llevan a ningún sitio ---------- */
	let relojAviso = 0;
	dialogo.querySelectorAll<HTMLButtonElement>('[data-jv-falso]').forEach((boton) => {
		boton.addEventListener('click', () => {
			const aviso = boton.closest('[data-jv-detalle], [data-jv-inicio]')?.querySelector<HTMLElement>('[data-jv-aviso]');
			if (!aviso) return;
			aviso.textContent = t.jvAvisoFalso;
			clearTimeout(relojAviso);
			relojAviso = window.setTimeout(() => {
				aviso.textContent = '';
			}, 3200);
		});
	});

	/* ---------- Móvil: la rueda se esconde al leer ---------- */
	/* Como en el real: al bajar con intención (24 px seguidos) se esconde
	   y deja el asa; deslizar arriba desde el asa o tocarla la saca. */
	const mando = dialogo.querySelector<HTMLElement>('[data-jv-mando]')!;
	const asa = dialogo.querySelector<HTMLButtonElement>('[data-jv-asa]')!;
	/* Suena solo si de verdad cambia, como en el real: nunca dos golpes
	   por el mismo cambio. Al cambiar de vista no suena: ese cambio ya
	   lleva su tic. */
	const mostrarRueda = (si: boolean, { sonar = true } = {}) => {
		if (sonar && si === mando.hasAttribute('data-oculta')) mecanismo(si);
		mando.toggleAttribute('data-oculta', !si);
		asa.setAttribute('aria-expanded', String(si));
		asa.setAttribute('aria-label', si ? 'Ocultar la rueda de áreas' : 'Mostrar la rueda de áreas');
	};
	let ultimoY = 0;
	let bajada = 0;
	scrollVentana.addEventListener(
		'scroll',
		() => {
			const y = scrollVentana.scrollTop;
			const d = y - ultimoY;
			ultimoY = y;
			if (!movil() || inicio.hidden) return;
			bajada = d > 0 ? bajada + d : 0;
			if (bajada > 24 && !mando.hasAttribute('data-oculta')) mostrarRueda(false);
		},
		{ passive: true },
	);
	let y0: number | null = null;
	let movido = false;
	asa.addEventListener('pointerdown', (e) => {
		y0 = e.clientY;
		movido = false;
		asa.setPointerCapture(e.pointerId);
	});
	asa.addEventListener('pointermove', (e) => {
		if (y0 === null) return;
		const d = e.clientY - y0;
		if (d < -16) {
			mostrarRueda(true);
			movido = true;
			y0 = null;
		} else if (d > 16) {
			mostrarRueda(false);
			movido = true;
			y0 = null;
		}
	});
	asa.addEventListener('pointerup', () => {
		y0 = null;
	});
	asa.addEventListener('pointercancel', () => {
		y0 = null;
	});
	asa.addEventListener('click', () => {
		if (!movido) mostrarRueda(mando.hasAttribute('data-oculta'));
		movido = false;
	});

	/* ---------- Vista: escritorio o dentro de un marco de móvil ---------- */
	/* La pastilla del selector, sobre la opción pulsada. */
	const segmentado = dialogo.querySelector<HTMLElement>('[data-jv-vistas]')!;
	const pulgar = dialogo.querySelector<HTMLElement>('[data-jv-pulgar]')!;
	function colocarPulgar(conMovimiento: boolean) {
		const activo = botonesModo.find((b) => b.getAttribute('aria-pressed') === 'true');
		if (!activo || !activo.offsetWidth) return;
		segmentado.toggleAttribute('data-quieto', !conMovimiento);
		pulgar.style.setProperty('--x', `${activo.offsetLeft}px`);
		pulgar.style.setProperty('--w', `${activo.offsetWidth}px`);
		if (!conMovimiento) {
			void pulgar.offsetWidth;
			segmentado.removeAttribute('data-quieto');
		}
	}
	/* Al abrir, al cargar la fuente o al cambiar la ventana: en su sitio,
	   sin deslizarse. */
	new ResizeObserver(() => colocarPulgar(false)).observe(segmentado);

	/* ---------- El cambio de vista ----------
	   El marco pasa del ancho completo al teléfono, o al revés, con FLIP:
	   se mide antes y después y se anima solo transform, a 60 fps. El
	   contenido se funde fuera, cambia de maqueta sin verse y vuelve. */
	const SALIDA = 150;
	const FORMA = 480;
	const ENTRADA = 170;
	const CURVA = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
	let enCurso: Animation[] = [];
	let cambiando = false;

	function terminarCambio() {
		enCurso.forEach((a) => a.cancel());
		enCurso = [];
		pantalla.classList.remove('jv-cambiando');
		cambiando = false;
	}

	function aplicarModo(modo: string) {
		marco.dataset.modo = modo;
		mostrarRueda(true, { sonar: false });
		scrollVentana.scrollTop = 0;
	}

	function marcarBotones(modo: string) {
		botonesModo.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.jvModo === modo)));
	}

	function ponerModo(modo: string, { animar = false } = {}) {
		if (cambiando) return;
		if (marco.dataset.modo === modo) {
			marcarBotones(modo);
			colocarPulgar(false);
			return;
		}
		marcarBotones(modo);
		colocarPulgar(animar);
		if (!animar || quieto.matches || !pantalla.animate) {
			aplicarModo(modo);
			return;
		}
		tic();
		cambiando = true;
		const hijos = [...pantalla.children] as HTMLElement[];

		/* 1. El contenido se va, con la maqueta de antes. */
		const salidas = hijos.map((h) =>
			h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SALIDA, easing: 'ease-in', fill: 'forwards' }),
		);
		enCurso = salidas;
		Promise.all(salidas.map((a) => a.finished))
			.then(() => {
				/* 2. Primero y último: la caja de antes y la de después. */
				const antes = pantalla.getBoundingClientRect();
				const estiloAntes = getComputedStyle(pantalla);
				const radioAntes = parseFloat(estiloAntes.borderTopLeftRadius) || 0;
				const sombraAntes = estiloAntes.boxShadow;
				aplicarModo(modo);
				const despues = pantalla.getBoundingClientRect();
				const estiloDespues = getComputedStyle(pantalla);
				const radioDespues = parseFloat(estiloDespues.borderTopLeftRadius) || 0;
				const sombraDespues = estiloDespues.boxShadow;
				const sx = antes.width / despues.width;
				const sy = antes.height / despues.height;
				const dx = antes.left + antes.width / 2 - (despues.left + despues.width / 2);
				const dy = antes.top + antes.height / 2 - (despues.top + despues.height / 2);

				/* 3. Invertir y soltar. El radio se divide por la escala para
				   que las esquinas no se deformen al estirarse. */
				pantalla.classList.add('jv-cambiando');
				const vacio = 'none';
				const forma = pantalla.animate(
					[
						{
							transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
							borderRadius: `${radioAntes / sx}px / ${radioAntes / sy}px`,
							boxShadow: sombraAntes === vacio ? sombraDespues.replace(/rgba?\([^)]*\)/g, 'transparent') : sombraAntes,
						},
						{
							transform: 'none',
							borderRadius: `${radioDespues}px`,
							boxShadow: sombraDespues === vacio ? sombraAntes.replace(/rgba?\([^)]*\)/g, 'transparent') : sombraDespues,
						},
					],
					{ duration: FORMA, easing: CURVA },
				);
				/* 4. El contenido vuelve cuando la forma casi ha llegado. */
				const entradas = hijos.map((h) =>
					h.animate([{ opacity: 0 }, { opacity: 1 }], {
						duration: ENTRADA,
						delay: FORMA - ENTRADA + 40,
						easing: 'ease-out',
						fill: 'backwards',
					}),
				);
				salidas.forEach((a) => a.cancel());
				enCurso = [forma, ...entradas];
				return Promise.all(enCurso.map((a) => a.finished));
			})
			.then(terminarCambio, () => {
				/* Cancelada al cerrar: el estado final ya está puesto. */
				if (marco.dataset.modo !== modo) aplicarModo(modo);
			});
	}
	botonesModo.forEach((b) => b.addEventListener('click', () => ponerModo(b.dataset.jvModo!, { animar: true })));

	/* ---------- La ventana ---------- */
	const scroll = createScrollLock();
	let origen: HTMLElement | null = null;

	function abrir(disparador: HTMLElement) {
		origen = disparador;
		scroll.lock();
		/* Siempre se abre en escritorio; en ventanas estrechas el selector
		   no se ve y la maqueta ya es la de móvil. */
		ponerModo('escritorio');
		dialogo!.showModal();
		/* Con la ventana ya visible, la pastilla se puede medir. */
		colocarPulgar(false);
		/* Sin rebote al entrar: el botón ya está arriba. */
		raiz!.classList.add('parado');
		/* El foco en el área elegida: las flechas funcionan desde ya. */
		radios[actual].focus();
	}

	function cerrarVentana() {
		if (!dialogo!.open) return;
		terminarCambio();
		dialogo!.close();
		scroll.unlock();
		/* Se vuelve a abrir en la rueda, no dentro de un área. */
		detalles.forEach((d) => {
			d.hidden = true;
		});
		inicio.hidden = false;
		scrollVentana.scrollTop = 0;
		origen?.focus();
		origen = null;
	}

	abrirBoton.addEventListener('click', () => abrir(abrirBoton));
	cerrar.addEventListener('click', cerrarVentana);

	/* Escape lo cierra por su cuenta; se intercepta para soltar el scroll,
	   igual que en el configurador. */
	dialogo.addEventListener('cancel', (e) => {
		e.preventDefault();
		/* Con la ayuda abierta a toques, Escape primero la cierra a ella. */
		if (info?.hasAttribute('data-abierto')) {
			mostrarInfo(false);
			return;
		}
		cerrarVentana();
	});
}
