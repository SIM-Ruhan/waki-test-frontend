"use client";
import { useEffect, useRef } from "react";
export default function Planet() {
  const ref = useRef(null);
  useEffect(() => {
    let dispose = () => {},
      gone = false;
    import("three").then((T) => {
      if (gone) return;
      const el = ref.current;
      let renderer;
      try {
        renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      } catch {
        return;
      }
      el.append(renderer.domElement);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      const scene = new T.Scene(),
        cam = new T.PerspectiveCamera(40, 1, 0.1, 100);
      cam.position.z = 6;
      const group = new T.Group();
      scene.add(group);
      const load = new T.TextureLoader(),
        day = load.load("/planet/earth.webp"),
        night = load.load("/planet/night.webp"),
        cloud = load.load("/planet/clouds.png");
      day.colorSpace = night.colorSpace = T.SRGBColorSpace;
      const geo = new T.SphereGeometry(1, 80, 64),
        mat = new T.MeshPhongMaterial({
          map: day,
          emissiveMap: night,
          emissive: 0xffca7c,
          emissiveIntensity: 0.45,
          shininess: 12,
        });
      const globe = new T.Mesh(geo, mat);
      group.add(globe);
      globe.rotation.z = 0.37;
      globe.rotation.y = 2;
      const clouds = new T.Mesh(
        geo,
        new T.MeshLambertMaterial({
          map: cloud,
          transparent: true,
          opacity: 0.11,
          depthWrite: false,
        }),
      );
      clouds.scale.setScalar(1.014);
      group.add(clouds);
      const sun = new T.DirectionalLight(0xcde7ff, 3);
      sun.position.set(-4, 3, 3);
      scene.add(sun, new T.AmbientLight(0x526491, 0.65));
      const coords = [];
      for (let i = 0; i < 1000; i++) {
        coords.push(
          (Math.random() - 0.5) * 24,
          (Math.random() - 0.5) * 16,
          -2 - Math.random() * 14,
        );
      }
      const stars = new T.BufferGeometry();
      stars.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
      const points = new T.Points(
        stars,
        new T.PointsMaterial({ size: 0.017, color: 0xabc6db }),
      );
      scene.add(points);
      const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      function size() {
        let w = el.clientWidth,
          h = el.clientHeight;
        renderer.setSize(w, h);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      }
      size();
      window.addEventListener("resize", size);
      let meshRoot, decoder;
      Promise.all([
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/loaders/DRACOLoader.js"),
      ]).then(([{ GLTFLoader }, { DRACOLoader }]) => {
        if (gone) return;
        decoder = new DRACOLoader().setDecoderPath("/planet/draco/");
        new GLTFLoader()
          .setDRACOLoader(decoder)
          .load("/planet/earth.glb", (g) => {
            if (gone) return;
            const mesh = g.scene.getObjectByProperty("isMesh", true);
            if (!mesh) return;
            mesh.geometry.computeBoundingSphere();
            const bounds = mesh.geometry.boundingSphere,
              copy = mesh.geometry.clone();
            copy.translate(
              -bounds.center.x,
              -bounds.center.y,
              -bounds.center.z,
            );
            copy.scale(1 / bounds.radius, 1 / bounds.radius, 1 / bounds.radius);
            meshRoot = new T.Mesh(copy, mesh.material);
            meshRoot.material.emissiveMap = night;
            meshRoot.material.emissive = new T.Color(0xefc493);
            meshRoot.material.emissiveIntensity = 0.6;
            globe.material.visible = false;
            globe.add(meshRoot);
          });
      });
      let frame;
      function draw(now) {
        const p = Math.min(
          1,
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        );
        group.position.set(
          Math.sin(p * Math.PI * 2) * -0.95,
          -2.45 + p * 2.2,
          0,
        );
        group.scale.setScalar(2.35 - p * 0.95);
        globe.rotation.y = 2 + (motion ? now * 0.000022 + p * 2 : 0);
        clouds.rotation.y = globe.rotation.y + 0.18;
        renderer.render(scene, cam);
        frame = requestAnimationFrame(draw);
      }
      draw(0);
      dispose = () => {
        cancelAnimationFrame(frame);
        decoder?.dispose();
        meshRoot?.geometry.dispose();
        meshRoot?.material.dispose();
        window.removeEventListener("resize", size);
        [
          geo,
          mat,
          clouds.material,
          stars,
          points.material,
          day,
          cloud,
          night,
          renderer,
        ].forEach((o) => o.dispose());
        renderer.domElement.remove();
      };
    });
    return () => {
      gone = true;
      dispose();
    };
  }, []);
  return <div aria-hidden="true" ref={ref} className="planet" />;
}
